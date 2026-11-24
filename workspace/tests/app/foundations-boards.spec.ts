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

test("the focus width and offset samples draw a thick ring and a visible gap, not the same ring", async ({ page }) => {
  await page.goto("/playground/foundations/shape");
  const ring = (name: string) => page.getByTestId(`shape-focus-${name}`).evaluate((element) => {
    const style = getComputedStyle(element);
    return { width: parseFloat(style.outlineWidth), offset: parseFloat(style.outlineOffset) };
  });
  const [width, offset] = [await ring("width"), await ring("offset")];
  expect(width.width).toBeGreaterThan(offset.width);
  expect(offset.offset).toBeGreaterThan(width.offset);
});

test("a font family stack breaks only after its commas", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/playground/foundations/typography");
  const name = page.locator("span", { hasText: /^-apple-system,$/ }).first();
  const lineHeight = await name.evaluate((element) => parseFloat(getComputedStyle(element).lineHeight));
  expect((await name.boundingBox())!.height).toBeLessThan(lineHeight * 1.5);
  await expect(name).toHaveCSS("white-space", "nowrap");
});

test("the calendar sheet aligns its strips by their top, so month heads line up", async ({ page }) => {
  await page.goto("/playground/calendar");
  await expect(page.locator("[data-sheet=strip]").first()).toHaveCSS("align-items", "flex-start");
  await page.goto("/playground/button");
  await expect(page.locator("[data-sheet=strip]").first()).toHaveCSS("align-items", "flex-end");
});

test("the layout z stack alternates raised and sunken faces", async ({ page }) => {
  await page.goto("/playground/foundations/layout");
  await page.locator("code", { hasText: /^layout\.elevation\.lifted$/ }).first().waitFor();
  const faces = await page.evaluate(() => {
    const stack = [...document.querySelectorAll("div")].find((div) => div.children.length >= 2 && [...div.children].every((child) => child.tagName === "SPAN" && getComputedStyle(child).position === "absolute"));
    return stack ? [...stack.children].map((child) => getComputedStyle(child).backgroundColor) : [];
  });
  expect(faces.length).toBeGreaterThanOrEqual(2);
  expect(faces[1]).not.toBe(faces[0]);
});
