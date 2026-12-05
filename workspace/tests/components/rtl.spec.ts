import { expect, test, type Locator, type Page } from "@playwright/test";

import { openHarness } from "../support/harness";

const BAR = 56;
const FOLDED_LTR = "matrix(0, -1, 1, 0, 0, 0)";
const FOLDED_RTL = "matrix(0, 1, -1, 0, 0, 0)";

const rtl = (page: Page) => page.evaluate(() => { document.documentElement.dir = "rtl"; });
const transform = (target: Locator) => target.evaluate((element) => getComputedStyle(element).transform);

test.use({ viewport: { width: 1440, height: 900 } });

test.describe("a narrow screen", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("[components.sidebar.drawer] stands against the right edge in RTL, waits off screen on the right and slides in from there", async ({ page }) => {
    await openHarness(page, "rtl");
    await rtl(page);
    const nav = page.getByTestId("rtl-sidebar");
    await expect.poll(async () => (await nav.boundingBox())!.x).toBeGreaterThanOrEqual(390);
    await expect(nav).toHaveAttribute("inert", "");

    await page.getByTestId("rtl-menu").click();
    await expect(nav).not.toHaveAttribute("inert", "");
    await expect.poll(async () => { const box = (await nav.boundingBox())!; return box.x + box.width; }).toBe(390);
    const open = (await nav.boundingBox())!;
    expect(open.y).toBe(BAR);
    expect(open.x).toBeGreaterThan(0);
  });
});

test.describe("a wide screen", () => {
  test("[components.sidebar.rail] keeps its line on the end edge of the rail in RTL, which is the left one", async ({ page }) => {
    await openHarness(page, "rtl");
    const borders = () => page.getByTestId("rtl-sidebar").evaluate((element) => {
      const style = getComputedStyle(element);
      return { left: style.borderLeftWidth, right: style.borderRightWidth };
    });
    expect(await borders()).toEqual({ left: "0px", right: "1px" });
    await rtl(page);
    expect(await borders()).toEqual({ left: "1px", right: "0px" });
    const nav = (await page.getByTestId("rtl-sidebar").boundingBox())!;
    expect(nav.x + nav.width).toBe(1440);
  });

  test("[components.sidebar.fold] points the folded chevron to the end, and in RTL the other way", async ({ page }) => {
    await openHarness(page, "rtl");
    const group = page.getByTestId("rtl-group");
    const toggle = group.getByRole("button", { name: "Printer" });
    const chevron = toggle.locator("svg");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect.poll(() => transform(chevron)).toBe(FOLDED_LTR);
    await rtl(page);
    await expect.poll(() => transform(chevron)).toBe(FOLDED_RTL);

    const open = page.getByTestId("rtl-sidebar").getByRole("button", { name: "Machine" });
    await expect(open).toHaveAttribute("aria-expanded", "true");
    await expect.poll(() => transform(open.locator("svg"))).toBe("none");
  });

  test("[components.panel.fold] points the folded chevron to the end, and in RTL the other way", async ({ page }) => {
    await openHarness(page, "panel");
    const toggle = page.getByTestId("notes").getByRole("button", { name: "Notes", exact: true });
    const chevron = toggle.locator("svg");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect.poll(() => transform(chevron)).toBe(FOLDED_LTR);
    await rtl(page);
    await expect.poll(() => transform(chevron)).toBe(FOLDED_RTL);

    const open = page.getByTestId("temps").getByRole("button", { name: "Temperatures", exact: true });
    await expect(open).toHaveAttribute("aria-expanded", "true");
    await expect.poll(() => transform(open.locator("svg"))).toBe("none");
  });

  test("[components.table.numeric] ends a numeric column on the left edge of its cell in RTL, and the other columns on the right", async ({ page }) => {
    await openHarness(page, "table");
    await rtl(page);
    const table = page.getByTestId("history");
    const header = table.getByRole("columnheader", { name: "Print time" });
    const cell = table.locator("tbody tr").first().locator("td").nth(3);
    const file = table.getByRole("columnheader", { name: "File" });
    const ends = (target: Locator) =>
      target.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const text = range.getBoundingClientRect();
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return { textAlign: style.textAlign, direction: style.direction, gapLeft: Math.round(text.left - box.left - parseFloat(style.paddingLeft)), gapRight: Math.round(box.right - text.right - parseFloat(style.paddingRight)) };
      });
    for (const target of [header, cell]) {
      const read = await ends(target);
      expect(read).toMatchObject({ textAlign: "end", direction: "rtl", gapLeft: 0 });
      expect(read.gapRight).toBeGreaterThan(0);
    }
    const start = await ends(file);
    expect(start).toMatchObject({ textAlign: "start", gapRight: 0 });
    expect(start.gapLeft).toBeGreaterThan(0);
  });

  test("[components.dialog.close-button] stands at the end of the title row in RTL, which is the left side", async ({ page }) => {
    await openHarness(page, "dialog");
    await rtl(page);
    await page.getByTestId("rename-open").click();
    const dialog = page.getByTestId("rename-dialog");
    await expect(dialog).not.toHaveAttribute("data-presence", /.+/);
    const title = (await dialog.getByRole("heading", { name: "Rename file" }).boundingBox())!;
    const button = (await dialog.getByRole("button", { name: "Close", exact: true }).boundingBox())!;
    expect(button.x + button.width).toBeLessThan(title.x + 1);
    expect(Math.abs(button.y + button.height / 2 - (title.y + title.height / 2))).toBeLessThanOrEqual(2);
  });
});
