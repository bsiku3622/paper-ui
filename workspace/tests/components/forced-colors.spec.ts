import { expect, test, type Locator } from "@playwright/test";

import { SHAPE_SOURCE } from "../../packages/paper-ui/src/tokens/shape";
import { px } from "../support/geometry";
import { openHarness } from "../support/harness";
import { system, systems } from "../support/system-colors";

test.skip(({ contextOptions }) => contextOptions.forcedColors !== "active", "forced colours are emulated only by chromium-forced-colors");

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
