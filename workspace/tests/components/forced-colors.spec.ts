import { expect, test, type Locator } from "@playwright/test";

import { SHAPE_SOURCE } from "../../packages/paper-ui/src/tokens/shape";
import { px } from "../support/geometry";
import { openHarness } from "../support/harness";
import { reachByKeyboard } from "../support/keyboard";
import { system, systems } from "../support/system-colors";

test.skip(({ contextOptions }) => contextOptions.forcedColors !== "active", "forced colours are emulated only by chromium-forced-colors");

const faces = (target: Locator) => target.evaluate((element) => ({ face: getComputedStyle(element).backgroundColor, text: getComputedStyle(element).color }));
const borders = (target: Locator) =>
  target.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      top: [style.borderTopWidth, style.borderTopStyle, style.borderTopColor],
      bottom: [style.borderBottomWidth, style.borderBottomStyle, style.borderBottomColor],
      left: [style.borderLeftWidth, style.borderLeftStyle, style.borderLeftColor],
      right: [style.borderRightWidth, style.borderRightStyle, style.borderRightColor],
    };
  });

const stroke = px(SHAPE_SOURCE.stroke.border);

test("[components.panel.forced-colors] a Panel keeps a solid CanvasText border, one stroke wide, since its face and shadow drop; a Panel with its own border keeps that border alone", async ({ page }) => {
  const canvasText = await openThen(page, "panel");
  for (const id of ["temps", "headless"]) {
    const edge = await borders(page.getByTestId(id));
    for (const side of [edge.top, edge.bottom, edge.left, edge.right]) expect(side, id).toEqual([stroke, "solid", canvasText]);
  }
  await expect(page.getByTestId("edged")).toBeVisible();
  expect((await borders(page.getByTestId("edged"))).top).toEqual([stroke, "solid", canvasText]);
});

test("[components.panel.forced-colors] a Panel with border=top adds no forced edge on its other sides", async ({ page }) => {
  await openHarness(page, "forced");
  const edge = await borders(page.getByTestId("forced-panel-top"));
  expect([edge.bottom[0], edge.left[0], edge.right[0]]).toEqual(["0px", "0px", "0px"]);
});

test("[components.dialog.forced-colors] [primitives.floating.forced-colors] a Dialog keeps a solid CanvasText border, one stroke wide, since its face, shadow and scrim drop", async ({ page }) => {
  const canvasText = await openThen(page, "dialog");
  await page.getByTestId("delete-open").click();
  const edge = await borders(page.getByTestId("delete-dialog"));
  for (const side of [edge.top, edge.bottom, edge.left, edge.right]) expect(side).toEqual([stroke, "solid", canvasText]);
});

test("[components.tooltip.forced-colors] an open Tooltip keeps a solid CanvasText border, one stroke wide, since its face and shadow drop", async ({ page }) => {
  await openHarness(page, "tooltip");
  const canvasText = await system(page, "CanvasText");
  await reachByKeyboard(page, page.getByTestId("trigger"));
  const edge = await borders(page.getByTestId("tip"));
  for (const side of [edge.top, edge.bottom, edge.left, edge.right]) expect(side).toEqual([stroke, "solid", canvasText]);
});

test("[components.date-picker.forced-colors] a DatePicker's open panel keeps a solid CanvasText border, one stroke wide", async ({ page }) => {
  await openHarness(page, "forced");
  const canvasText = await system(page, "CanvasText");
  await page.getByRole("button", { name: "date" }).click();
  const panel = page.getByRole("dialog");
  await expect(panel.getByRole("grid")).toBeVisible();
  const edge = await borders(panel);
  for (const side of [edge.top, edge.bottom, edge.left, edge.right]) expect(side).toEqual([stroke, "solid", canvasText]);
});

test("[components.range-calendar.forced-colors] a range's days between the endpoints keep a ButtonText line above and below, since the soft band drops", async ({ page }) => {
  const { ButtonText: buttonText } = await systems(page, "ButtonText");
  await openHarness(page, "forced");
  const bands = page.getByTestId("forced-range").locator('[data-part="range"]');
  expect(await bands.count()).toBeGreaterThan(2);
  for (let index = 0; index < (await bands.count()); index += 1) {
    const edge = await borders(bands.nth(index));
    expect(edge.top, `${index}`).toEqual([stroke, "solid", buttonText]);
    expect(edge.bottom, `${index}`).toEqual([stroke, "solid", buttonText]);
  }
});

async function openThen(page: import("@playwright/test").Page, name: "panel" | "dialog") {
  await openHarness(page, name);
  return system(page, "CanvasText");
}

test("[components.dialog.forced-colors] a Select's open list keeps a solid CanvasText border, one stroke wide, since its face and shadow drop", async ({ page }) => {
  await openHarness(page, "forced");
  const canvasText = await system(page, "CanvasText");
  await page.getByTestId("forced-select").getByRole("combobox").click();
  const list = page.getByRole("listbox");
  await expect(list).toBeVisible();
  const edge = await borders(list);
  for (const side of [edge.top, edge.bottom, edge.left, edge.right]) expect(side).toEqual([stroke, "solid", canvasText]);
});

test("[components.calendar.forced-colors] the chosen day of a Calendar and the ends of a RangeCalendar are a Highlight face with HighlightText, a day that is only today is not, and an unavailable chosen day is GrayText", async ({ page }) => {
  await openHarness(page, "forced");
  const { Highlight: highlight, HighlightText: highlightText } = await systems(page, "Highlight", "HighlightText");
  const chosen = page.getByTestId("forced-calendar").locator("[data-selected]");
  await expect(chosen).toHaveCount(1);
  expect(await faces(chosen)).toEqual({ face: highlight, text: highlightText });
  const ends = page.getByTestId("forced-range").locator("[data-selected]");
  await expect(ends).toHaveCount(2);
  for (const end of await ends.all()) expect(await faces(end)).toEqual({ face: highlight, text: highlightText });
  const { GrayText: gray } = await systems(page, "GrayText");
  expect((await faces(page.getByTestId("forced-calendar-disabled").locator("[data-selected]"))).face).toBe(gray);
  for (const day of await page.getByTestId("forced-calendar-today").locator("[role=button]").all()) expect((await faces(day)).face).not.toBe(highlight);
});

test("[components.sidebar.forced-colors] the current row is a Highlight face with HighlightText, and a row that is not current is not", async ({ page }) => {
  await openHarness(page, "sidebar");
  const { Highlight: highlight, HighlightText: highlightText } = await systems(page, "Highlight", "HighlightText");
  const current = page.getByTestId("sidebar-first");
  await expect(current).toHaveAttribute("aria-current", "page");
  expect(await faces(current)).toEqual({ face: highlight, text: highlightText });
  expect((await faces(page.getByTestId("sidebar-last"))).face).not.toBe(highlight);
});
