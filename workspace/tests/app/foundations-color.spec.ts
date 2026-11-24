import { expect, test } from "@playwright/test";

import { pageErrors } from "../support/console";

const PHONE = { width: 390, height: 844 };

test("the Color page names its columns in the site language", async ({ page }) => {
  await page.goto("/playground/foundations/color");
  await expect(page.getByText("토큰과 설명").first()).toBeVisible();
  await expect(page.getByText("라이트 값").first()).toBeVisible();
  await expect(page.getByText("Token and description")).toHaveCount(0);
});

test("the Color page drops the column header once rows stack on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/playground/foundations/color");
  for (const header of await page.getByText("토큰과 설명").all()) await expect(header).toBeHidden();
});

test("the palette matrix scrolls as a focusable named region on a phone", async ({ page }) => {
  const errors = pageErrors(page);
  await page.setViewportSize(PHONE);
  await page.goto("/playground/foundations/color");
  const region = page.getByRole("region", { name: /팔레트 표/ });
  await expect(region).toHaveAttribute("tabindex", "0");
  await region.focus();
  await expect(region).toBeFocused();
  for (const name of [/Accent tone 표/, /Accent × variant 표/]) {
    const table = page.getByRole("region", { name });
    await expect(table).toHaveAttribute("tabindex", "0");
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test.describe("dark theme and English", () => {
  test.use({ colorScheme: "dark" });
  test("the Color page names the dark value column", async ({ page }) => {
    await page.goto("/playground/foundations/color");
    await expect(page.getByText("다크 값").first()).toBeVisible();
  });
});

test.describe("English site", () => {
  test.use({ locale: "en-US" });
  test("the Color page names its columns in English", async ({ page }) => {
    await page.goto("/playground/foundations/color");
    await expect(page.getByText("Token and description").first()).toBeVisible();
    await expect(page.getByText("토큰과 설명")).toHaveCount(0);
  });
});
