import { expect, test, type Page } from "@playwright/test";

import { openHarness } from "../support/harness";
import { tab } from "../support/keyboard";

const open = (page: Page) => openHarness(page, "molecules", { part: "setting-row" });

test("[molecules.setting-row.label-click] pressing the label flips the Switch", async ({ page }) => {
  await open(page);
  const control = page.getByTestId("control-switch");
  await expect(control).not.toBeChecked();
  await page.getByText("Sync", { exact: true }).click();
  await expect(control).toBeChecked();
  await page.getByText("Sync", { exact: true }).click();
  await expect(control).not.toBeChecked();
});

test("[molecules.setting-row.wiring] the control names its description, and every label finds its control", async ({ page }) => {
  await open(page);
  const description = page.getByText("Keeps the copies equal.");
  const id = await description.getAttribute("id");
  expect(id).toBeTruthy();
  expect(await page.getByTestId("control-switch").getAttribute("aria-describedby")).toBe(id);
  await expect(page.getByRole("switch", { name: "Sync" })).toHaveCount(1);
  await expect(page.getByRole("slider", { name: "Volume" })).toHaveCount(1);
  await expect(page.getByRole("textbox", { name: "Name" })).toHaveCount(1);
  expect(await page.getByRole("textbox", { name: "Name" }).getAttribute("aria-describedby")).toBe(await page.getByText("Shown to others.").getAttribute("id"));
});

test("[molecules.setting-row.wiring] disabled and required reach the control", async ({ page }) => {
  await open(page);
  const control = page.getByTestId("control-disabled");
  await expect(control).toBeDisabled();
  expect(await control.evaluate((element) => (element as HTMLInputElement).required)).toBe(true);
});

test("[molecules.setting-row.wiring] Tab visits one stop per row", async ({ page }) => {
  await open(page);
  await tab(page);
  await expect(page.getByTestId("control-switch")).toBeFocused();
  await tab(page);
  await expect(page.locator('[data-testid="row-select"] :focus')).toHaveCount(1);
  await tab(page);
  await expect(page.getByTestId("control-slider")).toBeFocused();
  await tab(page);
  await expect(page.getByRole("textbox", { name: "Name" })).toBeFocused();
});

test("[molecules.setting-row.list] the list is a ul of li with a line under every row but the last", async ({ page }) => {
  await open(page);
  expect(await page.getByTestId("list").evaluate((element) => element.tagName)).toBe("UL");
  await expect(page.getByTestId("list").getByRole("listitem")).toHaveCount(3);
  const widths = await page.getByTestId("list").locator("> li").evaluateAll((rows) => rows.map((row) => parseFloat(getComputedStyle(row).borderBlockEndWidth)));
  expect(widths.slice(0, -1).every((width) => width > 0)).toBe(true);
  expect(widths.at(-1)).toBe(0);
  expect(await page.getByTestId("row-vertical").evaluate((element) => [element.tagName, getComputedStyle(element).borderBlockEndWidth])).toEqual(["DIV", "0px"]);
});

test("[molecules.setting-row.orientation] horizontal puts the control after the name on one line, vertical puts it under", async ({ page }) => {
  await open(page);
  const name = (await page.getByText("Sync", { exact: true }).boundingBox())!;
  const control = (await page.getByTestId("control-switch").boundingBox())!;
  const row = (await page.getByTestId("row-switch").boundingBox())!;
  expect(control.x).toBeGreaterThan(name.x + name.width);
  expect(control.x + control.width).toBeLessThanOrEqual(row.x + row.width + 1);
  const vertical = (await page.getByText("Name", { exact: true }).boundingBox())!;
  const field = (await page.getByTestId("control-field").boundingBox())!;
  expect(field.y).toBeGreaterThan(vertical.y + vertical.height);
});

test("[molecules.setting-row.orientation] at 360 px a wide control wraps beneath the name and nothing scrolls sideways", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await open(page);
  const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(scroll).toBeLessThanOrEqual(client);
  const row = (await page.getByTestId("row-narrow").boundingBox())!;
  const name = (await page.getByText("A long name for a setting that needs room").boundingBox())!;
  const select = (await page.locator('[data-testid="row-narrow"] [role="combobox"], [data-testid="row-narrow"] button').first().boundingBox())!;
  expect(select.y).toBeGreaterThanOrEqual(name.y + name.height - 1);
  expect(select.x).toBeGreaterThanOrEqual(row.x);
  expect(select.x + select.width).toBeLessThanOrEqual(row.x + row.width + 1);
});
