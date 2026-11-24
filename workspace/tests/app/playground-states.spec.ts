import { expect, test, type Page } from "@playwright/test";

import { pageErrors } from "../support/console";
import { chooseProp, openPlayground } from "../support/harness";

const strip = (page: Page) => page.getByTestId("state-strip");
const panel = (page: Page) => page.getByTestId("a11y-panel");
const toggle = (page: Page) => panel(page).getByRole("button", { name: "키보드와 역할", exact: true });

test("[app.playground.states-strip] the Button page draws five inert cells, and changing the variant changes the strip", async ({ page }) => {
  const errors = pageErrors(page);
  await openPlayground(page, "button", "Button");
  await expect(strip(page).getByRole("button")).toHaveCount(0);
  await expect(strip(page)).toHaveAttribute("inert", "");
  await expect(strip(page)).toHaveAttribute("aria-hidden", "true");
  await expect(strip(page).locator("[data-state]")).toHaveCount(5);
  await expect(strip(page).locator("[data-state] > :last-child")).toHaveText(["기본", "hover", "눌림", "포커스", "꺼짐"]);
  const face = (state: string) => strip(page).locator(`[data-state=${state}] button`).evaluate((element) => getComputedStyle(element).backgroundColor);
  const before = await face("rest");
  await chooseProp(page, "variant", "soft");
  await expect.poll(() => face("rest")).not.toBe(before);
  await expect(strip(page).locator("[data-state=disabled] button")).toBeDisabled();
  expect(errors).toEqual([]);
});

test("[app.playground.states-strip] a mark has no hover cell, and a page without states has no strip", async ({ page }) => {
  await openPlayground(page, "switch", "Switch");
  await expect(strip(page).locator("[data-state]")).toHaveCount(4);
  await expect(strip(page).locator("[data-state=hover]")).toHaveCount(0);
  await openPlayground(page, "badge", "Badge");
  await expect(strip(page)).toHaveCount(0);
});

test("[app.playground.a11y-panel] the panel is folded at first and lists the Button's role and its name once opened", async ({ page }) => {
  await openPlayground(page, "button", "Button");
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByTestId("a11y-roles")).toHaveCount(0);
  await toggle(page).click();
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "true");
  const roles = page.getByTestId("a11y-roles");
  await expect(roles.getByRole("row").filter({ has: page.getByRole("cell", { name: "button", exact: true }) }).getByRole("cell", { name: "버튼", exact: true })).toBeVisible();
  await expect(roles.getByRole("row").nth(1)).toContainText("1번째");
  await expect(page.getByTestId("a11y-keys").getByRole("cell", { name: "Space · Enter", exact: true })).toBeVisible();
});

test("[app.playground.a11y-panel] the panel follows the preview: a changed label and a disabled button show at once", async ({ page }) => {
  await openPlayground(page, "button", "Button");
  await toggle(page).click();
  const roles = page.getByTestId("a11y-roles");
  await page.getByRole("textbox", { name: "children", exact: true }).fill("Save draft");
  await expect(roles.getByRole("cell", { name: "Save draft", exact: true })).toBeVisible();
  await page.getByRole("switch", { name: "disabled", exact: true }).click();
  await expect(roles.getByRole("row").nth(1)).toContainText("없음");
});

test("[app.playground.a11y-panel] a Switch page names the switch, and the preview's own pictures and controls are not listed", async ({ page }) => {
  await openPlayground(page, "switch", "Switch");
  await toggle(page).click();
  const roles = page.getByTestId("a11y-roles");
  await expect(roles.getByRole("cell", { name: "switch", exact: true })).toBeVisible();
  await expect(page.getByTestId("a11y-keys").getByRole("cell", { name: "Space", exact: true })).toBeVisible();
  await expect(roles.getByRole("cell", { name: /background/ })).toHaveCount(0);
});

test("[app.playground.a11y-panel] a page that draws a tablist lists its tab stops and the arrow keys", async ({ page }) => {
  await openPlayground(page, "tabs", "Tabs");
  await toggle(page).click();
  await expect(page.getByTestId("a11y-roles").getByRole("cell", { name: "tablist", exact: true })).toBeVisible();
  await expect(page.getByTestId("a11y-roles").getByRole("cell", { name: "tab", exact: true }).first()).toBeVisible();
  await expect(page.getByTestId("a11y-keys").getByRole("cell", { name: "Home · End", exact: true }).first()).toBeVisible();
});

test.describe("on the English site", () => {
  test.use({ locale: "en-US" });

  test("[app.playground.a11y-panel] the panel and the strip read English", async ({ page }) => {
    await openPlayground(page, "button", "Button");
    await expect(page.getByRole("heading", { name: "States", exact: true })).toBeVisible();
    await expect(strip(page).locator("[data-state] > :last-child")).toHaveText(["Rest", "hover", "Pressed", "Focus", "Disabled"]);
    await panel(page).getByRole("button", { name: "Keyboard & roles", exact: true }).click();
    await expect(page.getByTestId("a11y-roles").getByRole("columnheader", { name: "Tab stop", exact: true })).toBeVisible();
    await expect(page.getByTestId("a11y-keys").getByRole("cell", { name: "Presses it", exact: true })).toBeVisible();
  });
});
