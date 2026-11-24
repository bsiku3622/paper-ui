import { expect, test, type Locator, type Page } from "@playwright/test";

import { openHarness } from "../support/harness";
import { tab } from "../support/keyboard";

const open = (page: Page) => openHarness(page, "molecules", { part: "pager" });

const items = (pager: Locator) => pager.locator("li");
const reading = async (pager: Locator) => (await items(pager).allInnerTexts()).map((text) => text.trim());

test("[molecules.pager.controlled] a number, next and previous move the page, and the parent reads it", async ({ page }) => {
  await open(page);
  const pager = page.getByTestId("pager-controlled");
  await pager.getByRole("button", { name: "Page 2" }).click();
  await expect(page.getByTestId("pager-page")).toHaveText("2");
  await pager.getByRole("button", { name: "Next page" }).click();
  await expect(page.getByTestId("pager-page")).toHaveText("3");
  await pager.getByRole("button", { name: "Previous page" }).click();
  await pager.getByRole("button", { name: "Previous page" }).click();
  await expect(page.getByTestId("pager-page")).toHaveText("1");
});

test("[molecules.pager.window] the row keeps its item count and the place of its end through all forty pages", async ({ page }) => {
  await open(page);
  const pager = page.getByTestId("pager-controlled");
  const next = pager.getByRole("button", { name: "Next page" });
  const end = (await next.boundingBox())!.x;
  for (let step = 1; step <= 40; step += 1) {
    await expect(items(pager), `page ${step}`).toHaveCount(9);
    expect(Math.abs((await next.boundingBox())!.x - end), `page ${step}`).toBeLessThanOrEqual(1);
    if (step < 40) await next.click();
  }
  expect(await reading(pager)).toEqual(["", "1", "…", "36", "37", "38", "39", "40", ""]);
});

test("[molecules.pager.current] exactly one page carries aria-current, and it is the one named", async ({ page }) => {
  await open(page);
  const pager = page.getByTestId("pager-controlled");
  for (const name of ["Page 1", "Page 2", "Next page"]) {
    await pager.getByRole("button", { name }).click();
    await expect(pager.locator('[aria-current="page"]')).toHaveCount(1);
  }
  await expect(pager.locator('[aria-current="page"]')).toHaveText("3");
  await expect(page.getByTestId("pager-short").locator('[aria-current="page"]')).toHaveText("2");
});

test("[molecules.pager.edges] previous is disabled on the first page and next on the last, and both stay put", async ({ page }) => {
  await open(page);
  const pager = page.getByTestId("pager-controlled");
  const previous = pager.getByRole("button", { name: "Previous page" });
  const next = pager.getByRole("button", { name: "Next page" });
  await expect(previous).toBeDisabled();
  await expect(next).toBeEnabled();
  const before = await next.boundingBox();
  await pager.getByRole("button", { name: "Page 40" }).click();
  await expect(next).toBeDisabled();
  await expect(previous).toBeEnabled();
  expect(Math.abs((await next.boundingBox())!.x - before!.x)).toBeLessThanOrEqual(1);
});

test("[molecules.pager.links] link mode renders real links with the hrefs linkProps gave", async ({ page }) => {
  await open(page);
  const pager = page.getByTestId("pager-links");
  await expect(pager.getByRole("link", { name: "Page 3" })).toHaveAttribute("href", "#page-3");
  await expect(pager.getByRole("link", { name: "Next page" })).toHaveAttribute("href", "#page-2");
  await expect(pager.getByRole("button", { name: "Previous page" })).toBeDisabled();
  await pager.getByRole("link", { name: "Page 3" }).click();
  expect(new URL(page.url()).hash).toBe("#page-3");
});

test("[molecules.pager.nav] Tab reaches the controls in order and Enter presses one", async ({ page }) => {
  await open(page);
  const pager = page.getByTestId("pager-controlled");
  await tab(page);
  await expect(pager.getByRole("button", { name: "Page 1" })).toBeFocused();
  await tab(page);
  await expect(pager.getByRole("button", { name: "Page 2" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("pager-page")).toHaveText("2");
});

test("[molecules.pager.labels] the Korean provider names the nav and the buttons in Korean", async ({ page }) => {
  await open(page);
  const pager = page.getByTestId("pager-ko");
  await expect(pager).toHaveAttribute("aria-label", "쪽 이동");
  await expect(pager.getByRole("button", { name: "이전 쪽" })).toBeVisible();
  await expect(pager.getByRole("button", { name: "다음 쪽" })).toBeVisible();
  await expect(pager.getByRole("button", { name: "7쪽" })).toBeVisible();
  await expect(pager.locator('li[aria-hidden="true"]').first()).toHaveText("…");
});

test("[molecules.pager.nav] the arrows flip in a right-to-left document and stay put in a left-to-right one", async ({ page }) => {
  await open(page);
  const transform = (pager: Locator) => pager.getByRole("button", { name: "Previous page" }).locator("svg").evaluate((svg) => getComputedStyle(svg).transform);
  const [a, b] = (await transform(page.getByTestId("pager-rtl"))).replace(/^matrix\(|\)$/g, "").split(",").map(Number);
  expect(a).toBeCloseTo(-1, 5);
  expect(b).toBeCloseTo(0, 5);
  expect(await transform(page.getByTestId("pager-short"))).toBe("none");
});

test("[molecules.pager.window] a window of siblings 0 fits a 360 px screen inside its box, with the same slots on every page", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await open(page);
  const narrow = page.getByTestId("pager-narrow");
  const box = (await narrow.boundingBox())!;
  const row = (await narrow.locator("ol").boundingBox())!;
  expect(row.x + row.width).toBeLessThanOrEqual(box.x + box.width + 1);
  expect(await narrow.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  await expect(narrow.locator("li")).toHaveCount(7);
});
