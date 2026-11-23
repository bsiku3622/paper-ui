import { expect, test, type Locator } from "@playwright/test";

import { openHarness } from "../support/harness";

const thumbOver = async (root: Locator, item: Locator) => {
  const thumb = root.locator("span[aria-hidden=true]");
  const [a, b] = [await thumb.boundingBox(), await item.boundingBox()];
  expect(Math.abs(a!.x - b!.x), "left").toBeLessThan(1);
  expect(Math.abs(a!.width - b!.width), "width").toBeLessThan(1);
};

// The chip is measured on mount, so the page is already RTL when it mounts.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      if (!document.documentElement) return;
      document.documentElement.dir = "rtl";
      observer.disconnect();
    });
    observer.observe(document, { childList: true });
  });
  await openHarness(page, "ground");
});

test("[atoms.slider.fill] fills from the right edge in RTL, so the fill gradient runs to the left", async ({ page }) => {
  const slider = page.getByTestId("slider");
  const image = (target: Locator) => target.evaluate((element) => getComputedStyle(element).backgroundImage);
  expect(await image(slider)).toMatch(/^linear-gradient\(to left,/);
  await page.evaluate(() => { document.documentElement.dir = "ltr"; });
  expect(await image(slider)).toMatch(/^linear-gradient\(to right,/);
});

test("[atoms.segment.radiogroup] counts the first item from the right in RTL, lays its chip over the chosen item and moves the choice with ArrowLeft and ArrowRight", async ({ page }) => {
  const root = page.getByTestId("segment-full");
  const first = root.getByRole("radio", { name: "가" });
  const second = root.getByRole("radio", { name: "나다라마" });
  const [a, b] = [(await first.boundingBox())!, (await second.boundingBox())!];
  expect(a.x).toBeGreaterThan(b.x);
  await expect(async () => thumbOver(root, second)).toPass();

  await first.click();
  await expect(first).toHaveAttribute("aria-checked", "true");
  await expect(async () => thumbOver(root, first)).toPass();
  await page.keyboard.press("ArrowLeft");
  await expect(second).toHaveAttribute("aria-checked", "true");
  await expect(second).toBeFocused();
  await expect(async () => thumbOver(root, second)).toPass();
  await page.keyboard.press("ArrowRight");
  await expect(first).toHaveAttribute("aria-checked", "true");
  await expect(first).toBeFocused();
  await expect(async () => thumbOver(root, first)).toPass();
});
