import { expect, test, type Page } from "@playwright/test";

import { SHAPE_SOURCE } from "../../packages/paper-ui/src/tokens/shape";
import { openHarness } from "../support/harness";
import { tab } from "../support/keyboard";
import { colors } from "../support/mode";
import { resolved } from "../support/style";

test.use({ viewport: { width: 1024, height: 900 } });

test.beforeEach(async ({ page }) => {
  await openHarness(page, "toolbar");
});

const name = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement | null)?.getAttribute("aria-label") ?? (document.activeElement as HTMLElement | null)?.textContent ?? "");
const stops = (page: Page, testid: string) => page.getByTestId(testid).locator("button").evaluateAll((buttons) => buttons.filter((button) => (button as HTMLButtonElement).tabIndex === 0).map((button) => button.getAttribute("aria-label") ?? button.textContent));

test("[components.toolbar.roving] is one Tab stop: Tab enters on the first button, the arrows move, Tab leaves, and Shift+Tab comes back to where focus was", async ({ page }) => {
  const bar = page.getByTestId("format");
  await expect(bar).toHaveAttribute("role", "toolbar");
  await expect(bar).toHaveAttribute("aria-orientation", "horizontal");
  expect(await stops(page, "format")).toEqual(["Undo"]);
  await page.getByTestId("before").focus();
  await tab(page);
  expect(await name(page)).toBe("Undo");
  await page.keyboard.press("ArrowRight");
  expect(await name(page)).toBe("Bold");
  await page.keyboard.press("ArrowRight");
  expect(await name(page)).toBe("Italic");
  expect(await stops(page, "format")).toEqual(["Italic"]);
  await tab(page);
  await expect(page.getByTestId("after")).toBeFocused();
  await tab(page, { shift: true });
  expect(await name(page)).toBe("Italic");
  await page.keyboard.press("End");
  expect(await name(page)).toBe("Clear");
  await page.keyboard.press("ArrowRight");
  expect(await name(page)).toBe("Clear");
  await page.keyboard.press("Home");
  expect(await name(page)).toBe("Undo");
  await page.keyboard.press("ArrowLeft");
  expect(await name(page)).toBe("Undo");
});

test("[components.toolbar.roving] leaves a disabled button out of the arrow order and the Tab order", async ({ page }) => {
  const redo = page.getByRole("button", { name: "Redo" });
  await expect(redo).toBeDisabled();
  await page.getByRole("button", { name: "Undo" }).focus();
  await page.keyboard.press("ArrowRight");
  expect(await name(page)).toBe("Bold");
  await page.keyboard.press("ArrowLeft");
  expect(await name(page)).toBe("Undo");
});

test("[components.toolbar.roving] a vertical toolbar moves with Up and Down and ignores Left and Right", async ({ page }) => {
  const bar = page.getByTestId("vertical");
  await expect(bar).toHaveAttribute("aria-orientation", "vertical");
  await page.getByRole("button", { name: "Select" }).focus();
  await page.keyboard.press("ArrowRight");
  expect(await name(page)).toBe("Select");
  await page.keyboard.press("ArrowDown");
  expect(await name(page)).toBe("Move");
  await page.keyboard.press("ArrowDown");
  expect(await name(page)).toBe("Erase");
  await page.keyboard.press("ArrowUp");
  expect(await name(page)).toBe("Move");
  await page.keyboard.press("Home");
  expect(await name(page)).toBe("Select");
});

test("[components.toolbar.roving] a toolbar of twelve buttons is still one Tab stop", async ({ page }) => {
  expect(await stops(page, "narrow")).toEqual(["Tool 1"]);
  await page.getByRole("button", { name: "Tool 1", exact: true }).focus();
  await page.keyboard.press("End");
  expect(await name(page)).toBe("Tool 12");
});

test("[components.toolbar.pressed] a selected button is pressed and framed, and a click or Space toggles it", async ({ page }) => {
  const bold = page.getByRole("button", { name: "Bold" });
  const italic = page.getByRole("button", { name: "Italic" });
  const read = (button: typeof bold) => button.evaluate((element) => {
    const style = getComputedStyle(element);
    return { face: style.backgroundColor, line: style.borderTopWidth, lineColor: style.borderTopColor, shape: style.borderTopLeftRadius };
  });
  await expect(bold).toHaveAttribute("aria-pressed", "false");
  await expect(italic).toHaveAttribute("aria-pressed", "true");
  const off = await read(bold);
  const on = await read(italic);
  expect(off.face).toBe("rgba(0, 0, 0, 0)");
  expect(on.face).not.toBe("rgba(0, 0, 0, 0)");
  expect(off.line).toBe("0px");
  expect(on.line).toBe("1px");
  expect(on.lineColor).not.toBe("rgba(0, 0, 0, 0)");
  // Dark framed has its line equal to the face on purpose, so compare with border.base, not the face.
  expect(on.lineColor).toBe(await resolved(page, colors().border.base));
  expect(on.shape).toBe(`${SHAPE_SOURCE.radius.control.sm}px`);
  await bold.click();
  await expect(bold).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => read(bold)).toEqual(on);
  await italic.focus();
  await page.keyboard.press("Space");
  await expect(italic).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByTestId("state")).toHaveText("bold=true italic=false clicks=0");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByTestId("state")).toHaveText("bold=true italic=false clicks=1");
});

test("[components.toolbar.groups] groups sit in a row with a one-pixel vertical rule between them, as tall as the row", async ({ page }) => {
  const groups = page.getByRole("group");
  await expect(groups.first()).toHaveAccessibleName("History");
  const history = (await groups.nth(0).boundingBox())!;
  const text = (await groups.nth(1).boundingBox())!;
  const rule = (await page.getByTestId("divider").boundingBox())!;
  expect(Math.abs(history.y - text.y)).toBeLessThan(1);
  expect(history.x + history.width).toBeLessThan(rule.x);
  expect(rule.x + rule.width).toBeLessThan(text.x);
  expect(rule.height).toBeGreaterThanOrEqual(history.height);
  expect(await page.getByTestId("divider").evaluate((element) => ({ width: getComputedStyle(element).borderInlineStartWidth, orientation: element.getAttribute("aria-orientation") }))).toEqual({ width: "1px", orientation: "vertical" });
});

test("[components.toolbar.groups] a vertical toolbar stacks its buttons and turns its dividers across", async ({ page }) => {
  const bar = page.getByTestId("vertical");
  const buttons = await bar.locator("button").evaluateAll((all) => all.map((button) => button.getBoundingClientRect().toJSON()));
  expect(buttons.length).toBe(3);
  for (let index = 1; index < buttons.length; index += 1) {
    expect(buttons[index].top).toBeGreaterThan(buttons[index - 1].bottom - 1);
    expect(buttons[index].left).toBe(buttons[0].left);
  }
  const rule = bar.getByRole("separator");
  await expect(rule).toHaveAttribute("aria-orientation", "horizontal");
  const box = (await rule.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(buttons[0].width - 1);
});

test("[components.toolbar.groups] a narrow toolbar wraps onto more rows instead of scrolling sideways", async ({ page }) => {
  const rows = await page.getByTestId("narrow").locator("button").evaluateAll((all) => new Set(all.map((button) => Math.round(button.getBoundingClientRect().top))).size);
  expect(rows).toBeGreaterThan(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});
