import { expect, test, type Locator } from "@playwright/test";

import { openHarness } from "../support/harness";

test.beforeEach(async ({ page }) => {
  await openHarness(page, "forms");
});

const heightOf = (box: Locator) => box.evaluate((element) => element.getBoundingClientRect().height);
const scrolls = (box: Locator) => box.evaluate((element) => element.scrollHeight > element.clientHeight + 0.5);

test("[atoms.textarea.autosize] grows with typed lines and shrinks when they go, never under rows, with nothing to scroll", async ({ page }) => {
  const box = page.getByTestId("auto");
  const rest = await heightOf(box);
  expect(rest).toBeCloseTo(await heightOf(page.getByTestId("plain")), 0);
  await box.focus();
  await page.keyboard.type("1\n2\n3\n4\n5\n6");
  const grown = await heightOf(box);
  expect(grown).toBeGreaterThan(rest + 40);
  expect(await scrolls(box)).toBe(false);
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Delete");
  expect(await heightOf(box)).toBeCloseTo(rest, 0);
  expect(await box.evaluate((element) => getComputedStyle(element).resize)).toBe("none");
  expect(await page.getByTestId("plain").evaluate((element) => getComputedStyle(element).resize)).toBe("vertical");
});

test("[atoms.textarea.autosize] stops at a max-height from the caller and scrolls inside there, and fits a value the caller sets", async ({ page }) => {
  const capped = page.getByTestId("auto-capped");
  await capped.focus();
  await page.keyboard.type("1\n2\n3\n4\n5\n6\n7\n8\n9\n10");
  expect(await heightOf(capped)).toBeCloseTo(100, 0);
  expect(await scrolls(capped)).toBe(true);
  const controlled = page.getByTestId("auto-controlled");
  const one = await heightOf(controlled);
  await page.getByTestId("auto-set").click();
  expect(await heightOf(controlled)).toBeGreaterThan(one + 60);
  expect(await scrolls(controlled)).toBe(false);
});

test("[atoms.textarea.autosize] fits again when its width changes and lines wrap differently", async ({ page }) => {
  const box = page.getByTestId("auto");
  await box.focus();
  await page.keyboard.type("word ".repeat(40));
  const wide = await heightOf(box);
  await box.evaluate((element) => { element.style.width = "13rem"; });
  await expect.poll(() => heightOf(box)).toBeGreaterThan(wide);
  expect(await scrolls(box)).toBe(false);
});

test("[primitives.field.required-mark] draws a dot after a required label only, in secondary ink, and the input is natively required", async ({ page }) => {
  const required = page.getByTestId("field-required");
  const dot = required.locator("label [aria-hidden]");
  await expect(dot).toHaveCount(1);
  await expect(page.getByTestId("field-optional").locator("label [aria-hidden]")).toHaveCount(0);
  const [box, labelBox] = await Promise.all([dot.boundingBox(), required.locator("label").boundingBox()]);
  expect(box!.width).toBeGreaterThan(3);
  expect(Math.abs(box!.width - box!.height)).toBeLessThan(0.5);
  expect(box!.x).toBeGreaterThan(labelBox!.x + 8);
  const painted = await Promise.all([dot, required.locator("label")].map((target) => target.evaluate((element) => ({ background: getComputedStyle(element).backgroundColor, color: getComputedStyle(element).color }))));
  expect(painted[0]!.background).toBe(painted[0]!.color);
  await expect(page.getByRole("textbox", { name: "Name", exact: true })).toHaveJSProperty("required", true);
  await expect(required.getByRole("textbox")).toBeVisible();
});

test("[primitives.field.group-controls] names a SegmentControl by the field's label, with its description and error, and marks it invalid", async ({ page }) => {
  const group = page.getByRole("radiogroup", { name: "Range" });
  await expect(group).toBeVisible();
  await expect(group).toHaveAttribute("aria-invalid", "true");
  await expect(group).toHaveAccessibleDescription("How far back to look Pick a range");
});
