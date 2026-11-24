import { expect, test, type Page } from "@playwright/test";

import { chooseProp, openPlayground } from "../support/harness";

const openRtl = async (page: Page) => {
  await openPlayground(page, "calendar", "Calendar");
  await page.getByRole("radiogroup", { name: "미리보기 방향", exact: true }).getByRole("radio", { name: "RTL", exact: true }).click();
  await chooseProp(page, "defaultValue", "2026-12-05");
};

test("[components.calendar.keyboard] mirrors the previous and next arrows under dir=rtl and leaves them alone under ltr", async ({ page }) => {
  await openPlayground(page, "calendar", "Calendar");
  const arrow = (name: RegExp) => page.getByRole("button", { name }).locator("svg");
  const transform = (name: RegExp) => arrow(name).evaluate((svg) => {
    const matrix = getComputedStyle(svg).transform;
    return matrix === "none" ? matrix : (new DOMMatrixReadOnly(matrix).a < 0 ? "turned" : matrix);
  });
  expect(await transform(/previous|이전/i)).toBe("none");
  expect(await transform(/next|다음/i)).toBe("none");
  await page.getByRole("radiogroup", { name: "미리보기 방향", exact: true }).getByRole("radio", { name: "RTL", exact: true }).click();
  expect(await transform(/previous|이전/i)).toBe("turned");
  expect(await transform(/next|다음/i)).toBe("turned");
});

test("[components.calendar.keyboard] turns the left and right arrows around inside a dir=rtl page", async ({ page }) => {
  await openRtl(page);
  const grid = page.getByRole("grid");
  await grid.getByRole("button", { name: /12월 5일|December 5,/ }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(grid.getByRole("button", { name: /12월 4일|December 4,/ })).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(grid.getByRole("button", { name: /12월 6일|December 6,/ })).toBeFocused();
});

test("[components.calendar.first-day] puts the chosen first weekday in the first column at the start side under ltr and rtl", async ({ page }) => {
  await openPlayground(page, "calendar", "Calendar");
  await chooseProp(page, "firstDayOfWeek", "mon");
  const heads = page.getByRole("grid").locator("thead th");
  await expect(heads.first()).toHaveText(/Mon|월/);
  const edge = async (index: number) => (await heads.nth(index).boundingBox())!.x;
  expect(await edge(0)).toBeLessThan(await edge(6));
  await page.getByRole("radiogroup", { name: "미리보기 방향", exact: true }).getByRole("radio", { name: "RTL", exact: true }).click();
  await expect(heads.first()).toHaveText(/Mon|월/);
  expect(await edge(0)).toBeGreaterThan(await edge(6));
});
