import { expect, test, type Page } from "@playwright/test";

import { SHAPE_SOURCE } from "../../packages/paper-ui/src/tokens/shape";
import { openHarness } from "../support/harness";
import { tab } from "../support/keyboard";

test.use({ viewport: { width: 1024, height: 800 } });

test.beforeEach(async ({ page }) => {
  await page.clock.install();
  await openHarness(page, "toast");
});

const stack = (page: Page) => page.getByRole("region", { name: "Notifications" });
const said = (page: Page) => page.evaluate(() => [...document.querySelectorAll("[data-live-announcer] [aria-live]")].map((region) => `${region.getAttribute("aria-live")}:${region.textContent}`));
const press = (page: Page, testid: string) => page.getByTestId(testid).click();

test("[components.toast.announce] says each message through the announcer, an error assertively with its tone word, and the card is no second live region", async ({ page }) => {
  await press(page, "raise");
  await press(page, "raise-error");
  await page.clock.runFor(200);
  const lines = await said(page);
  expect(lines).toContain("polite:Note 1");
  expect(lines).toContain("assertive:Error: Disk full");
  await expect(stack(page).locator('[role="status"], [role="alert"], [aria-live]')).toHaveCount(0);
  await expect(stack(page)).toContainText("Error: Disk full");
});

test("[components.toast.region] is a region named Notifications only while a notice is up, docked at the end of the window above its gutter", async ({ page }) => {
  await expect(stack(page)).toHaveCount(0);
  await press(page, "raise");
  await expect(stack(page)).toBeVisible();
  const box = (await stack(page).boundingBox())!;
  const gutter = SHAPE_SOURCE.space.lg;
  expect(Math.round(1024 - (box.x + box.width))).toBe(0);
  expect(Math.round(800 - (box.y + box.height))).toBe(0);
  const card = (await stack(page).locator("> *").first().boundingBox())!;
  expect(Math.round(1024 - (card.x + card.width))).toBe(gutter);
  await expect.poll(async () => { const box = (await stack(page).locator("> *").first().boundingBox())!; return Math.round(800 - (box.y + box.height)); }).toBe(gutter);
  expect(card.width).toBeLessThanOrEqual(SHAPE_SOURCE.measure.xs);
});

test("[components.toast.region] centres the stack when the placement is bottom", async ({ page }) => {
  await openHarness(page, "toast", { placement: "bottom" });
  await press(page, "raise");
  const card = (await stack(page).locator("> *").first().boundingBox())!;
  expect(Math.abs(card.x + card.width / 2 - 512)).toBeLessThan(1);
});

test("[components.toast.queue] keeps at most max notices, the oldest leaving first, and leaves by itself after the duration", async ({ page }) => {
  for (let index = 0; index < 4; index += 1) await press(page, "raise");
  await expect(stack(page).getByText("Note 1", { exact: true })).toHaveCount(0);
  for (const name of ["Note 2", "Note 3", "Note 4"]) await expect(stack(page).getByText(name, { exact: true })).toBeVisible();
  const [two, three, four] = await Promise.all(["Note 2", "Note 3", "Note 4"].map(async (name) => (await stack(page).getByText(name, { exact: true }).boundingBox())!.y));
  expect(two!).toBeLessThan(three!);
  expect(three!).toBeLessThan(four!);
  await page.clock.runFor(3500);
  await expect(stack(page)).toHaveCount(0);
});

test("[components.toast.pause] holds the time while the pointer is over a notice and while focus is inside it", async ({ page }) => {
  await press(page, "raise");
  const card = stack(page).getByText("Note 1", { exact: true });
  await card.hover();
  await page.clock.runFor(10000);
  await expect(card).toBeVisible();
  await page.mouse.move(5, 5);
  await page.clock.runFor(3500);
  await expect(card).toHaveCount(0);

  await press(page, "raise");
  await page.getByRole("button", { name: "Dismiss" }).focus();
  await page.mouse.move(5, 5);
  await page.clock.runFor(10000);
  await expect(stack(page).getByText("Note 2", { exact: true })).toBeVisible();
  await page.getByTestId("raise").focus();
  await page.clock.runFor(3500);
  await expect(stack(page).getByText("Note 2", { exact: true })).toHaveCount(0);
});

test("[components.toast.action] does not time out a notice with an action, runs onSelect and dismisses it, and is reached by Tab", async ({ page }) => {
  await press(page, "raise-action");
  await page.mouse.move(5, 5);
  await page.clock.runFor(30000);
  await expect(stack(page).getByText("Deleted", { exact: true })).toBeVisible();
  await page.getByTestId("clear").focus();
  for (let steps = 0; steps < 10; steps += 1) {
    await tab(page);
    if ((await page.evaluate(() => document.activeElement?.textContent)) === "Undo") break;
  }
  await expect(page.getByRole("button", { name: "Undo" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("state")).toHaveText("undone=1");
  await expect(stack(page).getByText("Deleted", { exact: true })).toHaveCount(0);
});

test("[components.toast.action] leaves after its own duration when one is given", async ({ page }) => {
  await press(page, "raise-timed");
  await page.mouse.move(5, 5);
  await page.clock.runFor(2500);
  await expect(stack(page).getByText("Timed action", { exact: true })).toHaveCount(0);
});

test("[components.toast.dismiss] closes with Escape from inside and with its button, and hands focus back to where it came from", async ({ page }) => {
  await press(page, "raise-action");
  await page.getByTestId("raise").focus();
  await page.getByRole("button", { name: "Undo" }).focus();
  await page.keyboard.press("Escape");
  await expect(stack(page).getByText("Deleted", { exact: true })).toHaveCount(0);
  await expect(page.getByTestId("raise")).toBeFocused();
  await press(page, "raise-action");
  await page.getByRole("button", { name: "Dismiss" }).click();
  await expect(stack(page).getByText("Deleted", { exact: true })).toHaveCount(0);
});

test("[components.toast.tone] draws its tone as a glyph and a hidden word, never colour alone", async ({ page }) => {
  await press(page, "raise-success");
  const card = stack(page).locator("> *").first();
  await expect(card.locator('svg[aria-hidden="true"]')).toHaveCount(2);
  await expect(card).toContainText("Success: Synced");
  const word = card.getByText("Success:", { exact: false }).first();
  expect((await word.boundingBox())?.width ?? 0).toBeLessThanOrEqual(1);
});

test("[components.toast.region] stays inside a 360 px window with a long notice, without sideways scroll", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await press(page, "raise-long");
  const first = stack(page).locator("> *").first();
  await expect.poll(async () => { const box = (await first.boundingBox())!; return Math.round(700 - (box.y + box.height)); }).toBeGreaterThanOrEqual(SHAPE_SOURCE.space.lg);
  const card = (await first.boundingBox())!;
  expect(card.x).toBeGreaterThanOrEqual(0);
  expect(card.x + card.width).toBeLessThanOrEqual(360);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test("[components.toast.queue] stands above an open modal Dialog", async ({ page }) => {
  await press(page, "modal-open");
  await expect(page.getByRole("dialog", { name: "Modal" })).toBeVisible();
  await press(page, "raise-in-modal");
  const card = stack(page).getByText("From the modal", { exact: true });
  await expect(card).toBeVisible();
  const z = await page.evaluate(() => {
    const zOf = (element: Element | null) => Number(getComputedStyle(element!).zIndex);
    const region = document.querySelector('[role="region"]');
    const dialog = document.querySelector('[role="dialog"]')!.parentElement;
    return { toast: zOf(region), modal: zOf(dialog) };
  });
  expect(z.toast).toBeGreaterThan(z.modal);
});
