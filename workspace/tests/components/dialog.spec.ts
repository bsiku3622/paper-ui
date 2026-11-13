import { expect, test, type Locator, type Page } from "@playwright/test";

import { COLOR_VALUES_BY_MODE } from "../../packages/paper-ui/src/tokens/colors";
import { LAYOUT_SOURCE } from "../../packages/paper-ui/src/tokens/layout";
import { SHAPE_SOURCE } from "../../packages/paper-ui/src/tokens/shape";
import { openHarness } from "../support/harness";

const LIGHT = COLOR_VALUES_BY_MODE.light;

const resolved = (page: Page, value: string) =>
  page.evaluate((value) => {
    const probe = document.createElement("i");
    probe.style.color = value;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, value);

const style = (target: Locator, ...keys: string[]) =>
  target.evaluate((element, keys) => {
    const computed = getComputedStyle(element) as unknown as Record<string, string>;
    return Object.fromEntries(keys.map((key) => [key, computed[key]!]));
  }, keys);

test.use({ viewport: { width: 1440, height: 900 } });

test.beforeEach(async ({ page }) => {
  await openHarness(page, "dialog");
});

test("[components.dialog.anatomy] opens over a scrim as a raised face with lg corners and xl padding, locks the page scroll, and keeps focus inside", async ({ page }) => {
  await page.getByTestId("delete-open").click();
  const dialog = page.getByTestId("delete-dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute("aria-modal", "true");
  expect(await style(dialog, "backgroundColor", "borderTopLeftRadius", "paddingLeft", "paddingTop")).toEqual({
    backgroundColor: await resolved(page, LIGHT.bg.raised),
    borderTopLeftRadius: `${SHAPE_SOURCE.radius.surface.lg}px`,
    paddingLeft: `${SHAPE_SOURCE.space.xl}px`,
    paddingTop: `${SHAPE_SOURCE.space.xl}px`,
  });
  const scrim = dialog.locator("xpath=..");
  expect((await style(scrim, "position")).position).toBe("fixed");
  await expect(dialog).not.toHaveAttribute("data-presence", /.+/);
  const box = (await dialog.boundingBox())!;
  expect(Math.abs(box.x + box.width / 2 - 720)).toBeLessThanOrEqual(1);
  expect(Math.abs(box.y + box.height / 2 - 450)).toBeLessThanOrEqual(1);
  for (let step = 0; step < 4; step += 1) {
    await page.keyboard.press("Tab");
    expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
  }
});

test("[components.dialog.anatomy] [components.dialog.name] is an alertdialog named by its title and described by its description, and Cancel closes it and returns focus to the opener", async ({ page }) => {
  const opener = page.getByTestId("delete-open");
  await opener.click();
  const dialog = page.getByRole("alertdialog", { name: "Delete benchy.gcode?", description: "This cannot be undone." });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Delete benchy.gcode?" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(page.getByTestId("removed")).toHaveText("removed 0");
  await opener.click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByTestId("removed")).toHaveText("removed 1");
});

test("[components.dialog.actions] gathers the actions in a row at the end, or stacks them at full width", async ({ page }) => {
  await page.getByTestId("delete-open").click();
  const dialog = page.getByTestId("delete-dialog");
  await expect(dialog).not.toHaveAttribute("data-presence", /.+/);
  const box = (await dialog.boundingBox())!;
  const cancel = (await page.getByRole("button", { name: "Cancel" }).boundingBox())!;
  const remove = (await page.getByRole("button", { name: "Delete", exact: true }).boundingBox())!;
  expect(Math.abs(cancel.y - remove.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(box.x + box.width - SHAPE_SOURCE.space.xl - (remove.x + remove.width))).toBeLessThanOrEqual(1);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.getByTestId("stack-open").click();
  const stacked = page.getByTestId("stack-dialog");
  await expect(stacked).not.toHaveAttribute("data-presence", /.+/);
  const frame = (await stacked.boundingBox())!;
  const start = (await page.getByRole("button", { name: "Start now" }).boundingBox())!;
  const cancelStack = (await page.getByRole("button", { name: "Cancel" }).boundingBox())!;
  expect(cancelStack.y).toBeGreaterThan(start.y + start.height - 1);
  expect(Math.round(start.width)).toBe(Math.round(frame.width - SHAPE_SOURCE.space.xl * 2));
  expect(Math.round(cancelStack.width)).toBe(Math.round(start.width));
});

test("[components.dialog.close-button] puts a close icon button named Close beside the title, and it closes the dialog", async ({ page }) => {
  await page.getByTestId("rename-open").click();
  const dialog = page.getByTestId("rename-dialog");
  const close = dialog.getByRole("button", { name: "Close", exact: true });
  const title = (await dialog.getByRole("heading", { name: "Rename file" }).boundingBox())!;
  const button = (await close.boundingBox())!;
  expect(button.x).toBeGreaterThan(title.x + title.width - 1);
  expect(Math.abs(button.y + button.height / 2 - (title.y + title.height / 2))).toBeLessThanOrEqual(2);
  await close.click();
  await expect(dialog).toBeHidden();
  await expect(page.getByTestId("rename-open")).toBeFocused();
});

test("[components.dialog.size] is 448, 736 or the content container wide, never past the window, and shrinks to a narrow window", async ({ page }) => {
  const widthOf = async (open: string, dialog: string) => {
    await page.getByTestId(open).click();
    const width = await page.getByTestId(dialog).evaluate((element) => (element as HTMLElement).offsetWidth);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId(dialog)).toBeHidden();
    return width;
  };
  expect(await widthOf("stack-open", "stack-dialog")).toBe(SHAPE_SOURCE.measure.xs);
  expect(await widthOf("rename-open", "rename-dialog")).toBe(SHAPE_SOURCE.measure.xl);
  expect(await widthOf("long-open", "long-dialog")).toBe(LAYOUT_SOURCE.container.content);
  await page.setViewportSize({ width: 390, height: 800 });
  await page.getByTestId("rename-open").click();
  const small = (await page.getByTestId("rename-dialog").boundingBox())!;
  expect(small.x).toBeGreaterThanOrEqual(0);
  expect(small.x + small.width).toBeLessThanOrEqual(390);
  expect(small.width).toBeGreaterThan(300);
});

test("[components.dialog.scroll] stops within the window's height and scrolls inside its face, with the page behind it locked", async ({ page }) => {
  await page.getByTestId("long-open").click();
  const dialog = page.getByTestId("long-dialog");
  const box = (await dialog.boundingBox())!;
  expect(box.height).toBeLessThanOrEqual(900);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(await dialog.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
  expect((await style(dialog, "overflowY")).overflowY).toBe("auto");
  const last = dialog.getByText("printer.cfg line 60");
  await last.scrollIntoViewIfNeeded();
  expect(await dialog.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");
});

test("[components.dialog.behavior] takes initialFocusRef, closes on Escape and on a press outside, and not when dismissable or keyboardDismissDisabled say so", async ({ page }) => {
  await page.getByTestId("rename-open").click();
  await expect(page.getByRole("textbox", { name: "File name" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("rename-dialog")).toBeHidden();
  await page.getByTestId("rename-open").click();
  await page.mouse.click(5, 5);
  await expect(page.getByTestId("rename-dialog")).toBeHidden();
  await page.getByTestId("locked-open").click();
  const locked = page.getByTestId("locked-dialog");
  await page.keyboard.press("Escape");
  await page.mouse.click(5, 5);
  await expect(locked).toBeVisible();
  await locked.getByRole("button", { name: "Close" }).click();
  await expect(locked).toBeHidden();
  await page.getByTestId("delete-open").click();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("changes")).toHaveText("false");
});
