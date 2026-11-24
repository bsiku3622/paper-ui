import { expect, test, type Locator } from "@playwright/test";

import { COLOR_VALUES_BY_MODE } from "../../packages/paper-ui/src/tokens/colors";
import { SHAPE_SOURCE } from "../../packages/paper-ui/src/tokens/shape";
import { TYPOGRAPHY_SOURCE } from "../../packages/paper-ui/src/tokens/typography";
import { openHarness } from "../support/harness";
import { reachByKeyboard } from "../support/keyboard";
import { resolved, style } from "../support/style";

const LIGHT = COLOR_VALUES_BY_MODE.light;

test.use({ viewport: { width: 1440, height: 1000 } });

test.beforeEach(async ({ page }) => {
  await openHarness(page, "table");
});

test("[components.table.look] draws a quiet header, one line under it and between the rows, none after the last, and no vertical line or zebra", async ({ page }) => {
  const head = page.getByTestId("history").getByRole("columnheader", { name: "File" });
  expect(await style(head, "color", "fontWeight", "whiteSpace", "verticalAlign", "borderBottomWidth", "borderBottomStyle", "borderBottomColor", "backgroundColor")).toEqual({
    color: await resolved(page, LIGHT.ink.secondary),
    fontWeight: String(TYPOGRAPHY_SOURCE.weight.medium),
    whiteSpace: "nowrap",
    verticalAlign: "middle",
    borderBottomWidth: "1px",
    borderBottomStyle: "solid",
    borderBottomColor: await resolved(page, LIGHT.border.base),
    backgroundColor: "rgba(0, 0, 0, 0)",
  });
  const cells = page.getByTestId("history").locator("tbody tr").locator("td:first-child");
  const lines = await cells.evaluateAll((all) => all.map((cell) => getComputedStyle(cell).borderBottomWidth));
  expect(lines).toEqual(["1px", "1px", "1px", "0px"]);
  const cell = page.getByTestId("history-file-1");
  expect(await style(cell, "color", "fontWeight", "borderInlineStartWidth", "borderInlineEndWidth", "borderTopWidth")).toEqual({
    color: await resolved(page, LIGHT.ink.primary),
    fontWeight: String(TYPOGRAPHY_SOURCE.weight.regular),
    borderInlineStartWidth: "0px",
    borderInlineEndWidth: "0px",
    borderTopWidth: "0px",
  });
  const faces = await page.getByTestId("history").locator("tbody tr").evaluateAll((all) => all.map((row) => getComputedStyle(row).backgroundColor));
  expect(new Set(faces)).toEqual(new Set(["rgba(0, 0, 0, 0)"]));
  const row = page.getByTestId("temps").locator("tbody th").first();
  expect(await style(row, "color")).toEqual({ color: await resolved(page, LIGHT.ink.primary) });
});

test("[components.table.density] sets the block padding to xs, sm and md, so a line of body text makes rows of 28, 36 and 44", async ({ page }) => {
  const expected = { compact: SHAPE_SOURCE.space.xs, regular: SHAPE_SOURCE.space.sm, comfortable: SHAPE_SOURCE.space.md };
  for (const [density, padding] of Object.entries(expected)) {
    const last = page.getByTestId(`density-${density}`).locator("tbody tr").last();
    expect(await style(last.locator("td").first(), "paddingTop", "paddingBottom")).toEqual({ paddingTop: `${padding}px`, paddingBottom: `${padding}px` });
    expect((await last.boundingBox())!.height).toBe(20 + padding * 2);
  }
  expect(await style(page.getByTestId("history-file-1"), "paddingTop")).toEqual({ paddingTop: `${SHAPE_SOURCE.space.sm}px` });
});

test("[components.table.numeric] ends the alignment of a numeric column, in digits of one width, on one line", async ({ page }) => {
  const header = page.getByTestId("history").getByRole("columnheader", { name: "Print time" });
  const cell = page.getByTestId("history").locator("tbody tr").first().locator("td").nth(3);
  for (const target of [header, cell]) {
    expect(await style(target, "textAlign", "fontVariantNumeric", "whiteSpace")).toEqual({ textAlign: "end", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" });
  }
  const lefts = await page.getByTestId("history").locator("tbody tr").evaluateAll((rows) =>
    rows.map((row) => {
      const target = row.querySelectorAll("td")[3]!;
      const range = document.createRange();
      range.selectNodeContents(target);
      return Math.round(range.getBoundingClientRect().right);
    }),
  );
  expect(new Set(lefts).size).toBe(1);
  expect(await style(page.getByTestId("history").getByRole("columnheader", { name: "File" }), "textAlign")).toEqual({ textAlign: "start" });
});

test("[components.table.inset] pads the outer cells of a row by the inset and the others by md", async ({ page }) => {
  const sides = (target: Locator) => style(target, "paddingLeft", "paddingRight");
  const padded = (px: number) => `${px}px`;
  const history = page.getByTestId("history").locator("tbody tr").first().locator("td");
  expect(await sides(history.first())).toEqual({ paddingLeft: padded(SHAPE_SOURCE.space.lg), paddingRight: padded(SHAPE_SOURCE.space.md) });
  expect(await sides(history.last())).toEqual({ paddingLeft: padded(SHAPE_SOURCE.space.md), paddingRight: padded(SHAPE_SOURCE.space.lg) });
  expect(await sides(history.nth(2))).toEqual({ paddingLeft: padded(SHAPE_SOURCE.space.md), paddingRight: padded(SHAPE_SOURCE.space.md) });
  expect(await sides(page.getByTestId("history").getByRole("columnheader", { name: "File" }))).toEqual({ paddingLeft: padded(SHAPE_SOURCE.space.lg), paddingRight: padded(SHAPE_SOURCE.space.md) });
  expect(await sides(page.getByTestId("inset-default").locator("td").first())).toEqual({ paddingLeft: padded(SHAPE_SOURCE.space.md), paddingRight: padded(SHAPE_SOURCE.space.md) });
  expect(await sides(page.getByTestId("inset-xl").locator("td").first())).toEqual({ paddingLeft: padded(SHAPE_SOURCE.space.xl), paddingRight: padded(SHAPE_SOURCE.space.md) });
  expect(await sides(page.getByTestId("inset-xl").locator("td").last())).toEqual({ paddingLeft: padded(SHAPE_SOURCE.space.md), paddingRight: padded(SHAPE_SOURCE.space.xl) });
});

test("[components.table.row] tints the selected row, and a hoverable row under the pointer, with a pointer cursor", async ({ page }) => {
  const selected = page.getByTestId("history-row-3");
  const other = page.getByTestId("history-row-1");
  await expect(selected).toHaveAttribute("aria-selected", "true");
  await expect(other).toHaveAttribute("aria-selected", "false");
  const tint = await resolved(page, LIGHT.interaction.selected);
  expect((await style(selected, "backgroundImage")).backgroundImage).toContain(tint);
  expect((await style(other, "backgroundImage")).backgroundImage).not.toContain(tint);
  expect((await style(other, "cursor")).cursor).toBe("pointer");
  expect((await style(page.getByTestId("temps").locator("tbody tr").first(), "cursor")).cursor).not.toBe("pointer");
  const hover = await resolved(page, LIGHT.interaction.bgHover.onSurface);
  await page.getByTestId("history-file-1").hover();
  await expect.poll(async () => (await style(other, "backgroundImage")).backgroundImage).toContain(hover);
  await other.click();
  await expect(other).toHaveAttribute("aria-selected", "true");
  await expect(selected).toHaveAttribute("aria-selected", "false");
  await page.getByTestId("history-file-1").hover();
  await expect.poll(async () => (await style(other, "backgroundImage")).backgroundImage).toContain(tint);
});

test("[components.table.row] marks a selected row with a ring on its cells under prefers-contrast: more, and with the highlight colours under forced colors", async ({ page }) => {
  const cell = page.getByTestId("history-row-3").locator("td").first();
  expect((await style(cell, "boxShadow")).boxShadow).toBe("none");
  await page.emulateMedia({ contrast: "more" });
  await expect.poll(async () => (await style(cell, "boxShadow")).boxShadow).not.toBe("none");
  await page.emulateMedia({ contrast: "no-preference", forcedColors: "active" });
  const row = page.getByTestId("history-row-3");
  const plain = page.getByTestId("history-row-1");
  await expect.poll(async () => (await style(row, "backgroundColor")).backgroundColor).not.toBe((await style(plain, "backgroundColor")).backgroundColor);
});

test("[components.table.row] draws a selected row's ring as one outline under prefers-contrast: more: top and bottom lines on every cell, the outer side only on the first and last", async ({ page }) => {
  const cells = page.getByTestId("history-row-3").locator("td");
  const first = cells.first();
  const middle = cells.nth(2);
  const last = cells.last();
  const ink = await resolved(page, LIGHT.ink.primary);
  await page.emulateMedia({ contrast: "more" });
  await expect.poll(async () => (await style(first, "boxShadow")).boxShadow).not.toBe("none");
  const offsets = async (cell: Locator) => [...((await style(cell, "boxShadow")).boxShadow ?? "").matchAll(/(-?\d+px) (-?\d+px) 0px 0px/g)].map((match) => `${match.slice(1, 3).join(" ")} 0px 0px`).sort();
  expect(await offsets(middle)).toEqual(["0px -1px 0px 0px", "0px 1px 0px 0px"].sort());
  expect(await offsets(first)).toEqual(["0px -1px 0px 0px", "0px 1px 0px 0px", "1px 0px 0px 0px"].sort());
  expect(await offsets(last)).toEqual(["-1px 0px 0px 0px", "0px -1px 0px 0px", "0px 1px 0px 0px"].sort());
  expect((await style(middle, "boxShadow")).boxShadow).toContain(ink);
  expect((await style(page.getByTestId("history-row-1").locator("td").first(), "boxShadow")).boxShadow).toBe("none");
  await page.getByTestId("history").screenshot({ path: test.info().outputPath("selected-row-contrast.png") });
  await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
  await expect.poll(async () => (await offsets(first)).join("|")).toBe(["-1px 0px 0px 0px", "0px -1px 0px 0px", "0px 1px 0px 0px"].sort().join("|"));
  expect(await offsets(last)).toEqual(["0px -1px 0px 0px", "0px 1px 0px 0px", "1px 0px 0px 0px"].sort());
});

test("[components.table.sort] names the order with aria-sort, flips it from the header's button, and works from the keyboard", async ({ page }) => {
  const header = page.getByTestId("history-started");
  const button = header.getByRole("button", { name: "Started" });
  await expect(header).toHaveAttribute("aria-sort", "descending");
  const arrow = () => header.locator("svg path").getAttribute("d");
  const before = await arrow();
  await button.click();
  await expect(header).toHaveAttribute("aria-sort", "ascending");
  expect(await arrow()).not.toBe(before);
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(header).toHaveAttribute("aria-sort", "descending");
  await page.keyboard.press("Space");
  await expect(header).toHaveAttribute("aria-sort", "ascending");
  expect((await style(button, "color")).color).toBe(await resolved(page, LIGHT.ink.primary));
  expect(await page.getByTestId("history").getByRole("columnheader", { name: "File" }).getAttribute("aria-sort")).toBeNull();
  const sortOnly = page.getByTestId("sort-only");
  await expect(sortOnly).toHaveAttribute("aria-sort", "ascending");
  expect(await sortOnly.locator("button").count()).toBe(0);
  expect((await style(sortOnly, "color")).color).toBe(await resolved(page, LIGHT.ink.primary));
  expect((await style(page.getByTestId("unsorted-plain"), "color")).color).toBe(await resolved(page, LIGHT.ink.secondary));
});

test("[components.table.truncate] cuts a truncating cell to one line with an ellipsis, in the room the other columns leave or in the width its header gives", async ({ page }) => {
  const cell = page.getByTestId("truncate-free");
  const frame = page.getByTestId("truncate-frame");
  expect(await style(cell, "textOverflow", "overflow", "whiteSpace")).toEqual({ textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" });
  const sizes = await cell.evaluate((element) => ({ scroll: element.scrollWidth, client: element.clientWidth, height: element.getBoundingClientRect().height }));
  expect(sizes.scroll).toBeGreaterThan(sizes.client);
  expect(sizes.height).toBeLessThan(40);
  expect(await frame.evaluate((box) => box.firstElementChild!.scrollWidth <= box.clientWidth)).toBe(true);
  await expect(page.getByTestId("truncate")).not.toHaveAttribute("tabindex", "0");
  const bounded = await page.getByTestId("truncate-width").evaluate((element) => element.getBoundingClientRect().width);
  expect(bounded).toBeLessThanOrEqual(140);
  expect(bounded).toBeGreaterThan(100);
  const history = await page.getByTestId("history-file-2").evaluate((element) => ({ scroll: element.scrollWidth, client: element.clientWidth, width: element.getBoundingClientRect().width }));
  expect(history.scroll).toBeGreaterThan(history.client);
  expect(history.width).toBeGreaterThanOrEqual(SHAPE_SOURCE.dimension.width.md);
});

test("[components.table.overflow] scrolls sideways in its box, reachable by keyboard only while it overflows, and drops a column below its breakpoint", async ({ page }) => {
  const box = page.getByTestId("overflow");
  expect(await box.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  expect(await style(box, "overflowX")).toEqual({ overflowX: "auto" });
  await expect(box).toHaveAttribute("tabindex", "0");
  await box.focus();
  await expect(box).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => box.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  await expect(box).toHaveAttribute("role", "region");
  await expect(box).toHaveAttribute("aria-label", "Overflow");
  await expect(page.getByTestId("fits")).not.toHaveAttribute("tabindex", /.*/);
  await expect(page.getByTestId("fits")).not.toHaveAttribute("role", /.*/);
  await expect(page.getByTestId("fits")).not.toHaveAttribute("aria-label", /.*/);
  await expect(page.getByTestId("fits")).not.toHaveAttribute("aria-labelledby", /.*/);
  await expect(page.getByTestId("hidden-header")).toBeVisible();
  await page.setViewportSize({ width: 600, height: 900 });
  await expect(page.getByTestId("hidden-header")).toBeHidden();
  expect(await box.locator("tbody td").evaluateAll((cells) => cells.filter((cell) => getComputedStyle(cell).display !== "none").length)).toBe(3);
});

test("[components.table.scroll-region] names the overflowing scroll box as a region with the table's name, and keeps that name on the table too", async ({ page }) => {
  const box = page.getByTestId("overflow");
  await expect(box).toHaveAttribute("role", "region");
  await expect(page.getByRole("region", { name: "Overflow" })).toHaveCount(1);
  await expect(page.getByRole("table", { name: "Overflow" })).toHaveCount(1);
});

test("[components.table.overflow] draws Paper's focus ring on the scroll box for a keyboard focus only, not for a mouse press", async ({ page }) => {
  const box = page.getByTestId("overflow");
  const ring = () => style(box, "outlineStyle", "outlineWidth", "outlineOffset", "outlineColor");
  await box.click({ position: { x: 4, y: 4 } });
  await expect(box).toBeFocused();
  expect((await ring()).outlineStyle).toBe("none");
  await reachByKeyboard(page, box);
  await expect(box).toBeFocused();
  await expect(box).toHaveAttribute("data-focus-visible", "true");
  expect(await ring()).toEqual({
    outlineStyle: "solid",
    outlineWidth: `${SHAPE_SOURCE.focus.width}px`,
    outlineOffset: `${SHAPE_SOURCE.focus.offset}px`,
    outlineColor: await resolved(page, LIGHT.interaction.focus),
  });
});

test("[components.table.overflow] draws the scroll box's focus ring in Highlight under forced colors", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  const box = page.getByTestId("overflow");
  await box.click({ position: { x: 4, y: 4 } });
  await reachByKeyboard(page, box);
  await expect(box).toHaveAttribute("data-focus-visible", "true");
  const highlight = await resolved(page, "Highlight");
  await expect.poll(async () => (await style(box, "outlineStyle", "outlineColor"))).toEqual({ outlineStyle: "solid", outlineColor: highlight });
});

test("[components.table.sticky] keeps the header at the top of its scroll box over the rows that pass under it", async ({ page }) => {
  const box = page.getByTestId("sticky");
  const header = page.getByTestId("sticky-header");
  expect(await style(header, "position")).toEqual({ position: "sticky" });
  expect(await style(box, "overflowY")).toEqual({ overflowY: "auto" });
  expect(await box.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(false);
  expect(await box.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
  await expect(box).toHaveAttribute("tabindex", "0");
  await expect(box).toHaveAttribute("role", "region");
  await box.evaluate((element) => { element.scrollTop = 120; });
  const top = (await box.boundingBox())!.y;
  await expect.poll(async () => Math.round((await header.boundingBox())!.y)).toBe(Math.round(top));
  expect((await style(header, "backgroundColor")).backgroundColor).toBe(await resolved(page, LIGHT.bg.raised));
});
