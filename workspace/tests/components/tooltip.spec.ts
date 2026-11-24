import { expect, test, type Page } from "@playwright/test";

import { openHarness } from "../support/harness";
import { reachByKeyboard } from "../support/keyboard";

test.use({ viewport: { width: 900, height: 900 } });

test.beforeEach(async ({ page }) => {
  await openHarness(page, "tooltip");
});

const trigger = (page: Page) => page.getByTestId("trigger");
const tip = (page: Page) => page.getByTestId("tip");
const state = (page: Page) => page.getByTestId("state");

test("[components.tooltip.anatomy] the trigger is the Atom's own button, described by a role=tooltip box while the tooltip is open", async ({ page }) => {
  await expect(trigger(page)).toHaveAttribute("aria-label", "Save");
  await expect(trigger(page)).not.toHaveAttribute("aria-describedby");
  await expect(tip(page)).toHaveCount(0);
  await trigger(page).hover();
  await expect(tip(page)).toBeVisible();
  await expect(tip(page)).toHaveAttribute("role", "tooltip");
  await expect(trigger(page)).toHaveAttribute("aria-describedby", (await tip(page).getAttribute("id")) ?? "");
  await expect(page.getByRole("button", { name: "Save" })).toHaveCount(1);
});

test("[components.tooltip.opening] hover opens it after the delay, and moving away closes it", async ({ page }) => {
  await trigger(page).hover();
  await expect(tip(page)).toHaveCount(0);
  await expect(tip(page)).toBeVisible();
  await expect(state(page)).toHaveText("open");
  await page.getByTestId("before").hover();
  await expect(tip(page)).toHaveCount(0);
  await expect(state(page)).toHaveText("closed");
});

test("[components.tooltip.opening] keyboard focus opens it at once, and moving focus away closes it", async ({ page }) => {
  await reachByKeyboard(page, trigger(page));
  await expect(tip(page)).toBeVisible();
  await expect(trigger(page)).toHaveAttribute("aria-describedby", (await tip(page).getAttribute("id")) ?? "");
  await page.getByTestId("before").focus();
  await expect(tip(page)).toHaveCount(0);
});

test("[components.tooltip.opening] focus from a mouse press does not open it", async ({ page }) => {
  await page.getByTestId("before").click();
  await trigger(page).focus();
  await page.waitForTimeout(400);
  await expect(tip(page)).toHaveCount(0);
});

test("[components.tooltip.hoverable] the pointer can move from the trigger onto the content without closing it", async ({ page }) => {
  await trigger(page).hover();
  await expect(tip(page)).toBeVisible();
  const box = (await tip(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
  await page.waitForTimeout(500);
  await expect(tip(page)).toBeVisible();
  await page.getByTestId("before").hover();
  await expect(tip(page)).toHaveCount(0);
});

test("[components.tooltip.escape] Escape closes it and leaves focus on the trigger", async ({ page }) => {
  await reachByKeyboard(page, trigger(page));
  await expect(tip(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tip(page)).toHaveCount(0);
  await expect(trigger(page)).toBeFocused();
});

test("[components.tooltip.escape] Escape closes the tooltip in a dialog first, and the dialog on the next press", async ({ page }) => {
  await page.getByTestId("dialog-open").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("dialog")).toBeVisible();
  await expect(page.getByTestId("dialog-trigger")).toBeFocused();
  await expect(page.getByTestId("dialog-tip")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("dialog-tip")).toHaveCount(0);
  await expect(page.getByTestId("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("dialog")).toHaveCount(0);
});

test("[components.tooltip.content] the content is not focusable and focus stays on the trigger", async ({ page }) => {
  await reachByKeyboard(page, trigger(page));
  await expect(tip(page)).toBeVisible();
  await expect(tip(page)).not.toHaveAttribute("tabindex");
  await expect(trigger(page)).toBeFocused();
});

test("[components.tooltip.disabled] a wrapper around a disabled button opens the tooltip on hover", async ({ page }) => {
  const wrapper = page.getByTestId("wrapper");
  await expect(wrapper.getByRole("button", { name: "Publish" })).toBeDisabled();
  await wrapper.hover();
  await expect(page.getByTestId("tip-disabled")).toBeVisible();
  await expect(wrapper).toHaveAttribute("aria-describedby", (await page.getByTestId("tip-disabled").getAttribute("id")) ?? "");
  await page.getByTestId("before").hover();
  await expect(page.getByTestId("tip-disabled")).toHaveCount(0);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 800 } });

  test("[components.tooltip.opening] flips below a trigger with no room above and stays inside the window", async ({ page }) => {
    const edge = page.getByTestId("edge-trigger");
    await edge.hover();
    const box = page.getByTestId("edge-tip");
    await expect(box).toBeVisible();
    await expect(box).toHaveAttribute("data-placement", "bottom");
    const [tipBox, edgeBox] = [(await box.boundingBox())!, (await edge.boundingBox())!];
    expect(tipBox.y).toBeGreaterThanOrEqual(edgeBox.y + edgeBox.height);
    expect(tipBox.x).toBeGreaterThanOrEqual(0);
    expect(tipBox.x + tipBox.width).toBeLessThanOrEqual(390);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
});
