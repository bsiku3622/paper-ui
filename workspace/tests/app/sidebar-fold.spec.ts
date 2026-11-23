import { expect, test } from "@playwright/test";

import { pageErrors } from "../support/console";
import { tab } from "../support/keyboard";

test("a folded docs group stays folded when the language switches, and its toggle writes the same stored key", async ({ page }) => {
  await page.goto("/docs/get-started/install");
  const nav = page.getByRole("navigation", { name: "문서 목차" });
  await nav.getByRole("button", { name: /Foundations/ }).click();
  await expect(nav.getByRole("button", { name: /Foundations/ })).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", { name: "View in English" }).click();
  const english = page.getByRole("navigation", { name: "Contents" });
  await expect(english.getByRole("button", { name: /Foundations/ })).toHaveAttribute("aria-expanded", "false");
  await english.getByRole("button", { name: /Foundations/ }).click();
  await expect(english.getByRole("button", { name: /Foundations/ })).toHaveAttribute("aria-expanded", "true");
  const keys = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("paper-site:sidebar-folded") ?? "{}")));
  expect(keys).toEqual(["docs"]);
});

test("a hash that is not valid percent-encoding leaves the docs page standing", async ({ page }) => {
  const errors = pageErrors(page);
  for (const hash of ["#%", "#%E0%A4%A"]) {
    await page.goto(`/docs/get-started/install${hash}`);
    await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("a code block wider than the page takes focus and scrolls with the arrow keys", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/docs/get-started/install");
  const block = page.getByRole("region", { name: /^코드/ }).first();
  await expect(block).toBeVisible();
  for (let step = 0; step < 40 && !(await block.evaluate((element) => element === document.activeElement)); step += 1) await tab(page);
  await expect(block).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => block.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
});

test("a page chunk that fails to load shows the error screen inside the site, with a way to reload", async ({ page }) => {
  await page.route(/(?:pages\/Docs\.tsx|assets\/Docs-[^/]*\.js)(?:\?.*)?$/, (route) => route.abort());
  await page.goto("/");
  await page.getByRole("navigation", { name: "주요 메뉴" }).getByRole("link", { name: "문서" }).click();
  await expect(page.getByRole("alert").getByText("페이지를 불러오지 못했습니다.")).toBeVisible();
  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page.getByRole("button", { name: "다시 불러오기" })).toBeVisible();
});
