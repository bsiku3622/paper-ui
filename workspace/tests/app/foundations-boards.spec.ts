import { expect, test } from "@playwright/test";

import { pageErrors } from "../support/console";

const PHONE = { width: 390, height: 844 };
const PAGES = ["layout", "motion", "shape", "typography"] as const;

for (const name of PAGES) {
  test(`the ${name} boards scroll as focusable named regions on a phone`, async ({ page }) => {
    const errors = pageErrors(page);
    await page.setViewportSize(PHONE);
    await page.goto(`/playground/foundations/${name}`);
    const region = page.getByRole("region", { name: /가로로 스크롤/ }).first();
    await expect(region).toHaveAttribute("tabindex", "0");
    await region.focus();
    await expect(region).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test("token names stay whole on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/playground/foundations/layout");
  const names = page.locator("code", { hasText: /^layout\.elevation\.lifted$/ }).first();
  const box = await names.boundingBox();
  const lineHeight = await names.evaluate((element) => parseFloat(getComputedStyle(element).lineHeight));
  expect(box!.height).toBeLessThan(lineHeight * 1.5);
});

test("the inset shadow row shows a Switch track, not a resting card", async ({ page }) => {
  await page.goto("/playground/foundations/layout");
  await expect(page.getByTestId("layout-inset-switch")).toHaveCount(1);
  await expect(page.getByTestId("layout-inset-switch")).toHaveAttribute("role", "switch");
});

test("a motion duration bar moves on focus and on click, not only on hover", async ({ page }) => {
  await page.goto("/playground/foundations/motion");
  const track = page.getByRole("button", { name: /200ms/ }).first();
  const dot = track.locator("span");
  const left = () => dot.evaluate((element) => element.getBoundingClientRect().left);
  const start = await left();
  await track.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect.poll(left).toBeGreaterThan(start);
  await track.press("Enter");
  await expect.poll(left).toBeGreaterThan(start);
});
