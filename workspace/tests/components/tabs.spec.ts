import { expect, test, type Locator, type Page } from "@playwright/test";

import { COLOR_VALUES_BY_MODE } from "../../packages/paper-ui/src/tokens/colors";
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

const tab = (root: Locator, name: string) => root.getByRole("tab", { name, exact: false }).filter({ hasText: name });
const panel = (root: Locator) => root.getByRole("tabpanel");

test.use({ viewport: { width: 900, height: 1400 } });

test.beforeEach(async ({ page }) => {
  await openHarness(page, "tabs");
});

test("[components.tabs.roles] is a named tablist of tabs, one Tab stop, and Tab from the list goes to the selected panel", async ({ page }) => {
  const root = page.getByTestId("focus");
  const list = root.getByRole("tablist", { name: "focus" });
  await expect(list).toBeVisible();
  await expect(root.getByRole("tab")).toHaveCount(4);
  await expect(tab(root, "Overview")).toHaveAttribute("aria-selected", "true");
  await page.getByTestId("before").focus();
  await page.keyboard.press("Tab");
  await expect(tab(root, "Overview")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(panel(root)).toBeFocused();
  await expect(panel(root)).toHaveText("Overview panel");
  await page.keyboard.press("Shift+Tab");
  await expect(tab(root, "Overview")).toBeFocused();
});

test("[components.tabs.ids] pairs a tab with its panel and hides the panels that are not selected", async ({ page }) => {
  const root = page.getByTestId("underline");
  const files = tab(root, "Files");
  const controls = (await files.getAttribute("aria-controls"))!;
  const target = page.locator(`[id="${controls}"]`);
  await expect(target).toHaveAttribute("role", "tabpanel");
  await expect(target).toHaveAttribute("aria-labelledby", (await files.getAttribute("id"))!);
  await expect(target).toBeHidden();
  await files.click();
  await expect(target).toBeVisible();
  await expect(root.getByRole("tabpanel")).toHaveCount(1);
});

test("[components.tabs.keyboard] moves with Left, Right, Home and End past a disabled tab, and loops nowhere", async ({ page }) => {
  const root = page.getByTestId("manual");
  await tab(root, "Overview").focus();
  await page.keyboard.press("ArrowRight");
  await expect(tab(root, "Files")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(tab(root, "Settings")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(tab(root, "Settings")).toBeFocused();
  await page.keyboard.press("Home");
  await expect(tab(root, "Overview")).toBeFocused();
  await page.keyboard.press("End");
  await expect(tab(root, "Settings")).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(tab(root, "Files")).toBeFocused();
});

test("[components.tabs.keyboard] mirrors the arrows in a right-to-left page", async ({ page }) => {
  const root = page.getByTestId("rtl");
  await tab(root, "Overview").focus();
  await page.keyboard.press("ArrowLeft");
  await expect(tab(root, "Files")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(tab(root, "Overview")).toBeFocused();
  const [first, second] = [(await tab(root, "Overview").boundingBox())!, (await tab(root, "Files").boundingBox())!];
  expect(first.x).toBeGreaterThan(second.x);
});

test("[components.tabs.paint] puts the underline rule under the selected tab in a right-to-left page", async ({ page }) => {
  const root = page.getByTestId("rtl");
  const rule = root.getByRole("tablist").locator(":scope > span[aria-hidden=true]");
  const under = async (name: string) => {
    const [item, mark] = [(await tab(root, name).boundingBox())!, (await rule.boundingBox())!];
    return { x: Math.abs(mark.x - item.x), width: Math.abs(mark.width - item.width) };
  };
  await expect.poll(async () => (await under("Overview")).x).toBeLessThan(1);
  await tab(root, "Files").click();
  await expect.poll(async () => (await under("Files")).x).toBeLessThan(1);
  expect((await under("Files")).width).toBeLessThan(1);
});

test("[components.tabs.activation] selects the tab as focus arrives and tells the owner, by default", async ({ page }) => {
  const root = page.getByTestId("underline");
  await tab(root, "Overview").focus();
  await page.keyboard.press("ArrowRight");
  await expect(tab(root, "Files")).toHaveAttribute("aria-selected", "true");
  await expect(panel(root)).toHaveText("Files panel");
  await expect(page.getByTestId("changes")).toHaveText("files");
  await page.keyboard.press("End");
  await expect(panel(root)).toHaveText("Settings panel");
});

test("[components.tabs.activation] with manual activation only moves focus until Enter or Space, and a click selects", async ({ page }) => {
  const root = page.getByTestId("manual");
  await tab(root, "Overview").focus();
  await page.keyboard.press("ArrowRight");
  await expect(tab(root, "Files")).toBeFocused();
  await expect(tab(root, "Overview")).toHaveAttribute("aria-selected", "true");
  await expect(panel(root)).toHaveText("Overview panel");
  await page.keyboard.press("Enter");
  await expect(tab(root, "Files")).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");
  await expect(panel(root)).toHaveText("Settings panel");
  await tab(root, "Overview").click();
  await expect(panel(root)).toHaveText("Overview panel");
});

test("[components.tabs.activation] never selects a disabled tab and follows a value its owner holds", async ({ page }) => {
  const root = page.getByTestId("controlled");
  await expect(page.getByTestId("controlled-value")).toHaveText("files");
  await expect(tab(root, "History")).toBeDisabled();
  await tab(root, "History").click({ force: true });
  await expect(page.getByTestId("controlled-value")).toHaveText("files");
  await tab(root, "Settings").click();
  await expect(page.getByTestId("controlled-value")).toHaveText("settings");
  await expect(panel(root)).toHaveText("Settings panel");
});

test("[components.tabs.paint] draws the underline look: one border.base line under the row and an ink rule under the selected tab", async ({ page }) => {
  const list = page.getByTestId("underline-list");
  const root = page.getByTestId("underline");
  expect(await style(list, "borderBottomWidth", "borderTopWidth", "borderBottomColor")).toEqual({
    borderBottomWidth: "1px",
    borderTopWidth: "0px",
    borderBottomColor: await resolved(page, LIGHT.border.base),
  });
  expect(Math.round((await list.boundingBox())!.width)).toBe(Math.round((await root.boundingBox())!.width));
  const rule = list.locator(":scope > span[aria-hidden=true]");
  await expect(rule).toHaveCount(1);
  expect((await style(rule, "backgroundColor")).backgroundColor).toBe(await resolved(page, LIGHT.ink.primary));
  const under = async (name: string) => {
    const [item, mark] = [(await tab(root, name).boundingBox())!, (await rule.boundingBox())!];
    return { x: Math.abs(mark.x - item.x), width: Math.abs(mark.width - item.width), bottom: Math.abs(mark.y + mark.height - (item.y + item.height)) };
  };
  await expect.poll(async () => (await under("Overview")).width).toBeLessThan(1);
  expect((await under("Overview")).x).toBeLessThan(1);
  expect((await under("Overview")).bottom).toBeLessThan(SHAPE_SOURCE.stroke.border + 1);
  await tab(root, "Settings").click();
  await expect.poll(async () => (await under("Settings")).x).toBeLessThan(1);
  expect((await under("Settings")).width).toBeLessThan(1);
  expect((await style(tab(root, "Settings"), "backgroundColor")).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  expect((await style(panel(root), "paddingTop")).paddingTop).toBe(`${SHAPE_SOURCE.space.md}px`);
});

test("[components.tabs.paint] draws the pill look: a field-faced row split by lines, the chosen tab on the chosen face, no rule and no check", async ({ page }) => {
  const list = page.getByTestId("pill-list");
  const root = page.getByTestId("pill");
  expect((await style(list, "backgroundColor", "borderTopColor")).borderTopColor).toBe(await resolved(page, LIGHT.border.base));
  await expect(list.locator(":scope > span[aria-hidden=true]")).toHaveCount(0);
  const chosen = tab(root, "Overview");
  expect((await style(chosen, "backgroundColor", "color"))).toEqual({ backgroundColor: await resolved(page, LIGHT.control.chosen), color: await resolved(page, LIGHT.ink.primary) });
  expect((await style(tab(root, "Files"), "backgroundColor")).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  await expect(chosen.locator("svg")).toBeVisible();
  await expect(chosen.locator("svg")).toHaveCount(1);
  await tab(root, "Files").click();
  await expect(tab(root, "Files")).toHaveAttribute("aria-selected", "true");
  await page.mouse.move(0, 0);
  const face = await resolved(page, LIGHT.control.chosen);
  await expect.poll(async () => (await style(tab(root, "Files"), "backgroundColor")).backgroundColor).toBe(face);
});

test("[components.tabs.paint] stands at the control height of its size, with the icon and the count inside the tab", async ({ page }) => {
  const small = (await page.getByTestId("focus-list").boundingBox())!;
  const regular = (await page.getByTestId("underline-list").boundingBox())!;
  expect(Math.round(small.height)).toBe(SHAPE_SOURCE.control.height.sm);
  expect(Math.round(regular.height)).toBe(SHAPE_SOURCE.control.height.md);
  const root = page.getByTestId("underline");
  const files = (await tab(root, "Files").boundingBox())!;
  const count = (await tab(root, "Files").locator("span").first().boundingBox())!;
  expect(count.x).toBeGreaterThan(files.x);
  expect(count.x + count.width).toBeLessThanOrEqual(files.x + files.width);
  const overview = (await tab(root, "Overview").boundingBox())!;
  const icon = (await tab(root, "Overview").locator("svg").boundingBox())!;
  expect(icon.x).toBeGreaterThanOrEqual(overview.x);
  expect(icon.x + icon.width).toBeLessThanOrEqual(overview.x + overview.width);
});
