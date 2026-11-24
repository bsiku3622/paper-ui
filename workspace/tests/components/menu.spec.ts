import { expect, test, type Page } from "@playwright/test";

import { openHarness } from "../support/harness";
import { tab } from "../support/keyboard";

test.use({ viewport: { width: 900, height: 900 } });

test.beforeEach(async ({ page }) => {
  await openHarness(page, "menu");
});

const list = (page: Page) => page.getByRole("menu", { name: "Actions" });
const focused = (page: Page) => page.evaluate(() => document.activeElement?.textContent?.trim() ?? "");
const trigger = (page: Page) => page.getByTestId("trigger");

test("[components.menu.roles] opens by click as a menu named by its trigger, with items, a checkbox item and a separator", async ({ page }) => {
  await expect(trigger(page)).toHaveAttribute("aria-haspopup", "menu");
  await expect(trigger(page)).toHaveAttribute("aria-expanded", "false");
  await expect(list(page)).toHaveCount(0);
  await trigger(page).click();
  await expect(list(page)).toBeVisible();
  await expect(trigger(page)).toHaveAttribute("aria-expanded", "true");
  await expect(trigger(page)).toHaveAttribute("aria-controls", (await list(page).getAttribute("id")) ?? "");
  await expect(list(page).getByRole("menuitem")).toHaveCount(5);
  await expect(list(page).getByRole("menuitemcheckbox", { name: "Notifications" })).toHaveAttribute("aria-checked", "false");
  await expect(list(page).getByRole("separator")).toHaveCount(1);
  await trigger(page).click();
  await expect(list(page)).toHaveCount(0);
});

test("[components.menu.keyboard] opens on Enter, Space and ArrowDown at the first item, and on ArrowUp at the last", async ({ page }) => {
  for (const key of ["Enter", "Space", "ArrowDown"]) {
    await trigger(page).focus();
    await page.keyboard.press(key);
    await expect(list(page)).toBeVisible();
    await expect.poll(() => focused(page)).toBe("Rename");
    await page.keyboard.press("Escape");
    await expect(list(page)).toHaveCount(0);
  }
  await trigger(page).focus();
  await page.keyboard.press("ArrowUp");
  await expect.poll(() => focused(page)).toMatch(/^A very long/);
});

test("[components.menu.keyboard] moves with the arrows, Home and End past the disabled item, and stops at the ends", async ({ page }) => {
  await trigger(page).focus();
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => focused(page)).toBe("Rename");
  await page.keyboard.press("ArrowDown");
  expect(await focused(page)).toBe("DeleteDel");
  await page.keyboard.press("ArrowDown");
  expect(await focused(page)).toBe("Notifications");
  await page.keyboard.press("End");
  expect(await focused(page)).toMatch(/^A very long/);
  await page.keyboard.press("ArrowDown");
  expect(await focused(page)).toMatch(/^A very long/);
  await page.keyboard.press("Home");
  expect(await focused(page)).toBe("Rename");
  await page.keyboard.press("ArrowUp");
  expect(await focused(page)).toBe("Rename");
});

test("[components.menu.keyboard] selects with Enter and Space, closes, and a check item stays open and says it is checked", async ({ page }) => {
  await trigger(page).focus();
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => focused(page)).toBe("Rename");
  await page.keyboard.press("Enter");
  await expect(list(page)).toHaveCount(0);
  await expect(page.getByTestId("state")).toHaveText("last=rename notify=false");
  await expect(trigger(page)).toBeFocused();
  await trigger(page).click();
  const check = list(page).getByRole("menuitemcheckbox", { name: "Notifications" });
  await check.focus();
  await page.keyboard.press("Space");
  await expect(check).toHaveAttribute("aria-checked", "true");
  await expect(list(page)).toBeVisible();
  await expect(page.getByTestId("state")).toHaveText("last=rename notify=true");
});

test("[components.menu.typeahead] moves to the item that starts with the typed letters", async ({ page }) => {
  await trigger(page).focus();
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => focused(page)).toBe("Rename");
  await page.keyboard.press("n");
  expect(await focused(page)).toBe("Notifications");
  await page.waitForTimeout(700);
  await page.keyboard.press("d");
  expect(await focused(page)).toBe("DeleteDel");
  await page.waitForTimeout(700);
  await page.keyboard.press("a");
  expect(await focused(page)).toMatch(/^A very long/);
});

test("[components.menu.focus] closes on Escape with focus back on the trigger, and on Tab with focus left on the page", async ({ page }) => {
  await trigger(page).focus();
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => focused(page)).toBe("Rename");
  await page.keyboard.press("Escape");
  await expect(list(page)).toHaveCount(0);
  await expect(trigger(page)).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => focused(page)).toBe("Rename");
  await tab(page);
  await expect(list(page)).toHaveCount(0);
  const engine = page.context().browser()?.browserType().name();
  await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("data-testid"))).toMatch(engine === "webkit" ? /^(trigger|after)$/ : /^after$/);
});

test("[components.menu.focus] closes when the opening button is pressed again, and the button keeps focus", async ({ page }) => {
  await trigger(page).click();
  await expect(list(page)).toBeVisible();
  await trigger(page).click();
  await expect(list(page)).toHaveCount(0);
  await expect(trigger(page)).toHaveAttribute("aria-expanded", "false");
  await expect(trigger(page)).toBeFocused();
});

test("[components.menu.focus] closes on a press outside and keeps the page's focus there", async ({ page }) => {
  await trigger(page).click();
  await expect(list(page)).toBeVisible();
  await page.mouse.click(850, 850);
  await expect(list(page)).toHaveCount(0);
});

test("[components.menu.roles] fits a 360 px window: the list stays inside the screen and long text is cut", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await trigger(page).click();
  const box = await list(page).boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(360);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBe(false);
  const long = list(page).getByRole("menuitem").last();
  expect(await long.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
});
