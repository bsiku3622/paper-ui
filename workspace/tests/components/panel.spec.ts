import { expect, test, type Locator, type Page } from "@playwright/test";

import { COLOR_VALUES_BY_MODE } from "../../packages/paper-ui/src/tokens/colors";
import { SHAPE_SOURCE } from "../../packages/paper-ui/src/tokens/shape";
import { TYPOGRAPHY_SOURCE } from "../../packages/paper-ui/src/tokens/typography";
import { openHarness } from "../support/harness";

const LIGHT = COLOR_VALUES_BY_MODE.light;

const resolved = (page: Page, value: string) =>
  page.evaluate((value) => {
    const probe = document.createElement("i");
    probe.style.color = value;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, value);

const style = (target: Locator, ...keys: string[]) =>
  target.evaluate((element, keys) => {
    const computed = getComputedStyle(element) as unknown as Record<string, string>;
    return Object.fromEntries(keys.map((key) => [key, computed[key]!]));
  }, keys);

const header = (panel: Locator) => panel.locator(":scope > div").first();
const body = (panel: Locator) => panel.locator(":scope > div").last();
const toggle = (panel: Locator, name: string) => panel.getByRole("button", { name, exact: true });

// Where the first glyph of a node starts, ignoring the padding of the box that holds it.
const textLeft = (target: Locator) =>
  target.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return range.getBoundingClientRect().left;
  });

test.use({ viewport: { width: 1440, height: 1200 } });

test.beforeEach(async ({ page }) => {
  await openHarness(page, "panel");
});

test("[components.panel.surface] is a raised face with md corners that clips what is inside, with no shadow and no border unless asked", async ({ page }) => {
  const plain = page.getByTestId("notes");
  expect(await style(plain, "backgroundColor", "borderTopLeftRadius", "overflow", "boxShadow", "borderTopWidth")).toEqual({
    backgroundColor: await resolved(page, LIGHT.bg.raised),
    borderTopLeftRadius: `${SHAPE_SOURCE.radius.surface.md}px`,
    overflow: "hidden",
    boxShadow: "none",
    borderTopWidth: "0px",
  });
  const edged = page.getByTestId("edged");
  expect((await style(edged, "boxShadow")).boxShadow).not.toBe("none");
  expect((await style(edged, "borderTopWidth")).borderTopWidth).toBe("1px");
});

test("[components.panel.anatomy] is a region named by its title, with no header without a title and without actions", async ({ page }) => {
  await expect(page.getByRole("region", { name: "Temperatures", exact: true }).first()).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Temperatures", exact: true }).first()).toBeVisible();
  await expect(page.getByRole("heading", { level: 3, name: "Notes" })).toBeVisible();
  const headless = page.getByTestId("headless");
  await expect(headless.locator(":scope > div")).toHaveCount(1);
  expect((await headless.locator(":scope > div").first().boundingBox())!.y).toBeCloseTo((await headless.boundingBox())!.y, 0);
});

test("[components.panel.header] is 52 high with a 16 inline inset, one border.base line under it while the body shows, and none when folded", async ({ page }) => {
  const panel = page.getByTestId("temps");
  const head = header(panel);
  expect(await style(head, "paddingLeft", "paddingRight", "borderBottomWidth", "borderBottomColor")).toEqual({
    paddingLeft: `${SHAPE_SOURCE.space.lg}px`,
    paddingRight: `${SHAPE_SOURCE.space.lg}px`,
    borderBottomWidth: "1px",
    borderBottomColor: await resolved(page, LIGHT.border.base),
  });
  expect((await head.boundingBox())!.height).toBe(SHAPE_SOURCE.control.height.sm + SHAPE_SOURCE.space.sm * 2);
  const title = panel.getByRole("heading", { name: "Temperatures", exact: true });
  expect(await style(title, "fontWeight")).toEqual({ fontWeight: String(TYPOGRAPHY_SOURCE.weight.semibold) });
  await toggle(panel, "Temperatures").click();
  expect((await style(head, "borderBottomWidth")).borderBottomWidth).toBe("0px");
  expect((await head.boundingBox())!.height).toBe(SHAPE_SOURCE.control.height.sm + SHAPE_SOURCE.space.sm * 2);
});

test("[components.panel.header] puts the icon before the title and the actions at the end, and wraps the actions under the title when the panel is narrow", async ({ page }) => {
  const panel = page.getByTestId("temps");
  const icon = (await panel.getByTestId("temps-icon").boundingBox())!;
  const title = (await panel.getByRole("heading", { name: "Temperatures" }).boundingBox())!;
  const presets = (await panel.getByRole("button", { name: "Presets" }).boundingBox())!;
  const box = (await panel.boundingBox())!;
  expect(icon.x + icon.width).toBeLessThanOrEqual(title.x);
  expect(presets.x).toBeGreaterThan(title.x + title.width);
  expect(Math.round(box.x + box.width - SHAPE_SOURCE.space.lg - (presets.x + presets.width))).toBeLessThanOrEqual(SHAPE_SOURCE.control.height.xs + SHAPE_SOURCE.space.xs);
  const narrow = page.getByTestId("narrow");
  const narrowTitle = (await narrow.getByRole("heading", { name: "Temperatures" }).boundingBox())!;
  const first = (await narrow.getByRole("button", { name: "Preset one" }).boundingBox())!;
  expect(first.y).toBeGreaterThanOrEqual(narrowTitle.y + narrowTitle.height);
});

test("[components.panel.fold] folds from a small ghost icon button named by the title, with aria-expanded and aria-controls, a turning chevron and a hidden body", async ({ page }) => {
  const panel = page.getByTestId("temps");
  const button = toggle(panel, "Temperatures");
  const controlled = body(panel);
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(button).toHaveAttribute("aria-controls", (await controlled.getAttribute("id"))!);
  const size = (await button.boundingBox())!;
  expect(size.height).toBe(SHAPE_SOURCE.control.height.xs);
  const chevron = button.locator("svg");
  expect((await style(chevron, "transform")).transform).toBe("none");
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(controlled).toBeHidden();
  await expect.poll(async () => (await style(chevron, "transform")).transform).not.toBe("none");
  await page.keyboard.press("Space");
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(controlled).toBeVisible();
  await expect(page.getByTestId("notes").getByText("First line of the body.")).toBeHidden();
  await page.getByTestId("notes").getByRole("button", { name: "Notes" }).click();
  await expect(page.getByTestId("notes").getByText("First line of the body.")).toBeVisible();
});

test("[components.panel.fold] follows open and onOpenChange when the app holds the state", async ({ page }) => {
  const panel = page.getByTestId("camera");
  await expect(page.getByTestId("camera-state")).toHaveText("open");
  await toggle(panel, "Camera").click();
  await expect(page.getByTestId("camera-state")).toHaveText("folded");
  await expect(body(panel)).toBeHidden();
});

test("[components.panel.body] pads the body by the header's inset, with lg between its children", async ({ page }) => {
  const panel = page.getByTestId("notes");
  await toggle(panel, "Notes").click();
  const content = body(panel);
  expect(await style(content, "paddingTop", "paddingLeft", "rowGap")).toEqual({
    paddingTop: `${SHAPE_SOURCE.space.lg}px`,
    paddingLeft: `${SHAPE_SOURCE.space.lg}px`,
    rowGap: `${SHAPE_SOURCE.space.lg}px`,
  });
  const lines = panel.getByText(/line of the body/);
  const first = (await lines.first().boundingBox())!;
  const second = (await lines.last().boundingBox())!;
  expect(Math.round(second.y - (first.y + first.height))).toBe(SHAPE_SOURCE.space.lg);
});

test("[components.panel.flush] lines the text of a table's outer cells up with the header's inset, so the first cell starts where the icon or title does", async ({ page }) => {
  const temps = page.getByTestId("temps");
  const origin = (await temps.boundingBox())!.x;
  expect(await style(body(temps), "paddingLeft", "paddingTop")).toEqual({ paddingLeft: "0px", paddingTop: "0px" });
  const icon = (await temps.getByTestId("temps-icon").boundingBox())!;
  const cell = temps.getByRole("rowheader", { name: "Hotend" });
  const heading = temps.getByRole("columnheader", { name: "Name" });
  expect(Math.round(icon.x - origin)).toBe(SHAPE_SOURCE.space.lg);
  expect(Math.round((await textLeft(cell)) - origin)).toBe(SHAPE_SOURCE.space.lg);
  expect(Math.round((await textLeft(heading)) - origin)).toBe(SHAPE_SOURCE.space.lg);
  const camera = page.getByTestId("camera");
  const cameraOrigin = (await camera.boundingBox())!.x;
  const title = camera.getByRole("heading", { name: "Camera" });
  expect(Math.round((await textLeft(title)) - cameraOrigin)).toBe(SHAPE_SOURCE.space.lg);
  expect(Math.round((await textLeft(camera.getByRole("rowheader", { name: "Hotend" }))) - cameraOrigin)).toBe(SHAPE_SOURCE.space.lg);
  const last = temps.locator("tbody tr").first().locator("td").last();
  const right = await last.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return range.getBoundingClientRect().right;
  });
  const box = (await temps.boundingBox())!;
  expect(Math.round(box.x + box.width - right)).toBe(SHAPE_SOURCE.space.lg);
});
