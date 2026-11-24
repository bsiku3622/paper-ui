import { expect, test } from "@playwright/test";

import { openHarness } from "../support/harness";
import { reachByKeyboard } from "../support/keyboard";
import { style } from "../support/style";

test.use({ viewport: { width: 1000, height: 900 } });

test.beforeEach(async ({ page }) => {
  await openHarness(page, "scroll");
});

test("[primitives.scroll.focusable-when-overflowing] is reached by keyboard and scrolled by the arrow keys while it overflows, and is no Tab stop when it fits", async ({ page, browserName }) => {
  const wide = page.getByTestId("wide");
  expect(await wide.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  await expect(wide).toHaveAttribute("tabindex", "0");
  await reachByKeyboard(page, wide);
  const tall = page.getByTestId("tall");
  await expect(tall).toHaveAttribute("tabindex", "0");
  const short = page.getByTestId("short");
  await expect(short).not.toHaveAttribute("tabindex", /.*/);
  expect(await short.evaluate((element) => element.tabIndex)).toBe(-1);
  // Playwright's WebKit does not run the default arrow-key scroll of a focused scroller.
  if (browserName === "webkit") return;
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => wide.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  await tall.focus();
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => tall.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
});

test("[primitives.scroll.focusable-when-overflowing] measures again when the box resizes: it stays a Tab stop at 390 px with no page overflow, and stops being one once its content wraps", async ({ page }) => {
  const box = page.getByTestId("hooked");
  await expect(box).toHaveAttribute("tabindex", "0");
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(box).toHaveAttribute("tabindex", "0");
  expect(await box.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await box.evaluate((element) => { element.style.whiteSpace = "normal"; });
  await expect(box).not.toHaveAttribute("tabindex", /.*/);
});

test("[primitives.scroll.named] is a region named by its label only while it overflows", async ({ page }) => {
  await expect(page.getByRole("region", { name: "Wide line" })).toHaveCount(1);
  await expect(page.getByRole("region", { name: "Tall list" })).toHaveCount(1);
  await expect(page.getByRole("region", { name: "Short line" })).toHaveCount(0);
  await expect(page.getByTestId("short")).not.toHaveAttribute("role", /.*/);
  await expect(page.getByTestId("short")).not.toHaveAttribute("aria-label", /.*/);
});

test("[primitives.scroll.element] is one element that takes as, native attributes and the visible box's props", async ({ page }) => {
  const box = page.getByTestId("hooked");
  expect(await box.evaluate((element) => element.tagName)).toBe("SECTION");
  await expect(box).toHaveAttribute("id", "hooked");
  await expect(box).toHaveAttribute("aria-describedby", "note");
  expect(await style(box, "overflowX", "overflowY")).toEqual({ overflowX: "auto", overflowY: "auto" });
});

test("[primitives.scroll.focus-ring] draws Paper's focus ring for a keyboard focus only, not for a mouse press", async ({ page }) => {
  const wide = page.getByTestId("wide");
  await wide.click({ position: { x: 20, y: 5 } });
  await expect(wide).toBeFocused();
  await expect(wide).not.toHaveAttribute("data-focus-visible", /.*/);
  const tall = page.getByTestId("tall");
  await reachByKeyboard(page, tall);
  await expect(tall).toHaveAttribute("data-focus-visible", "true");
  expect((await style(tall, "outlineStyle")).outlineStyle).not.toBe("none");
});
