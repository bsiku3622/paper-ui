import { expect, test, type Page } from "@playwright/test";

import { STAT_SIZES } from "../../packages/paper-ui/src/tokens/shape";
import { TYPOGRAPHY_SOURCE } from "../../packages/paper-ui/src/tokens/typography";
import { colors, contrast } from "../support/contrast";
import { openHarness } from "../support/harness";

const open = (page: Page) => openHarness(page, "molecules", { part: "stat" });

const ROLE_SIZE = { sm: "20px", md: "24px", lg: "32px" } as const;

test("[molecules.stat.semantics] a lone Stat is a dl of dt and dd, and a grouped one is a div of dt and dd inside the group's dl", async ({ page }) => {
  await open(page);
  const lone = await page.getByTestId("stat-md").evaluate((element) => ({ tag: element.tagName, children: [...element.children].map((child) => child.tagName) }));
  expect(lone).toEqual({ tag: "DL", children: ["DT", "DD"] });
  const group = await page.getByTestId("stat-group").evaluate((element) => ({
    tag: element.tagName,
    cells: [...element.children].map((child) => ({ tag: child.tagName, children: [...child.children].map((inner) => inner.tagName) })),
  }));
  expect(group.tag).toBe("DL");
  expect(group.cells).toHaveLength(4);
  for (const cell of group.cells) expect(cell).toEqual({ tag: "DIV", children: ["DT", "DD"] });
  await expect(page.getByTestId("stat-tone").locator("dd")).toHaveText("12.4MB/s+3% from last week");
});

test("[molecules.stat.sizes] the value is set in the role's size, and all sizes are weight 600", async ({ page }) => {
  await open(page);
  for (const size of STAT_SIZES) {
    const value = await page.getByTestId(`stat-${size}`).getByText("1,284", { exact: true }).evaluate((element) => {
      const style = getComputedStyle(element);
      return { size: style.fontSize, weight: style.fontWeight, figures: style.fontVariantNumeric };
    });
    expect(value.size, size).toBe(ROLE_SIZE[size]);
    expect(value.weight, size).toBe(String(TYPOGRAPHY_SOURCE.weight.semibold));
    expect(value.figures, size).toContain("tabular-nums");
  }
});

for (const scheme of ["light", "dark"] as const) {
  test(`[molecules.stat.label-ink] in ${scheme}, the label is the secondary ink and not the tertiary`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page);
    const stat = page.getByTestId("stat-md");
    const label = (await colors(stat.locator("dt"))).color;
    const value = (await colors(stat.getByText("1,284", { exact: true }))).color;
    const faceOf = (locator: typeof stat) => locator.evaluate((element) => {
      for (let node: Element | null = element; node; node = node.parentElement) {
        const face = getComputedStyle(node).backgroundColor;
        if (face !== "rgba(0, 0, 0, 0)" && face !== "transparent") return face;
      }
      return getComputedStyle(document.body).backgroundColor;
    });
    expect(contrast(label, await faceOf(stat)), `${scheme} label`).toBeGreaterThanOrEqual(4.5);
    const inPanel = page.getByTestId("stat-panel").locator("dt").first();
    expect(contrast((await colors(inPanel)).color, await faceOf(inPanel)), `${scheme} label on the panel face`).toBeGreaterThanOrEqual(4.5);
    expect(label).not.toBe(value);
  });
}

test("[molecules.stat.tone-note] the tone colours the note and not the value or the label", async ({ page }) => {
  await open(page);
  const stat = page.getByTestId("stat-tone");
  const note = (await colors(stat.getByText("+3% from last week"))).color;
  const label = (await colors(stat.locator("dt"))).color;
  const value = (await colors(stat.getByText("12.4", { exact: true }))).color;
  expect(note).not.toBe(label);
  expect(note).not.toBe(value);
  const plain = page.getByTestId("stat-md");
  expect((await colors(plain.locator("dt"))).color).toBe(label);
  expect((await colors(plain.getByText("1,284", { exact: true }))).color).toBe(value);
});

test("[molecules.stat.surfaceless] has no face, line or shadow of its own, in a group or alone", async ({ page }) => {
  await open(page);
  for (const id of ["stat-md", "stat-tone", "stat-narrow-group"]) {
    const style = await page.getByTestId(id).evaluate((element) => {
      const computed = getComputedStyle(element);
      return { background: computed.backgroundColor, shadow: computed.boxShadow, border: computed.borderTopWidth, outline: computed.outlineStyle };
    });
    expect(style, id).toEqual({ background: "rgba(0, 0, 0, 0)", shadow: "none", border: "0px", outline: "none" });
  }
  const cells = await page.getByTestId("stat-group").evaluate((element) => [...element.children].map((child) => getComputedStyle(child).borderTopWidth + getComputedStyle(child).borderInlineStartWidth));
  expect(cells.every((width) => width === "0px0px")).toBe(true);
});

test("[molecules.stat.group] at 1440 the cells stand in one row, each at least the narrowest width", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const cells = await page.getByTestId("stat-group").evaluate((element) => [...element.children].map((child) => child.getBoundingClientRect()).map(({ x, y, width }) => ({ x, y, width })));
  expect(cells).toHaveLength(4);
  expect(new Set(cells.map((cell) => Math.round(cell.y))).size).toBe(1);
  for (const cell of cells) expect(cell.width).toBeGreaterThanOrEqual(160);
});

test("[molecules.stat.group] at 360 the cells reflow into rows with no sideways scroll", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await open(page);
  const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(scroll).toBeLessThanOrEqual(client);
  const group = (await page.getByTestId("stat-narrow-group").boundingBox())!;
  const cells = await page.getByTestId("stat-narrow-group").evaluate((element) => [...element.children].map((child) => child.getBoundingClientRect()).map(({ x, y, width }) => ({ x, y, width })));
  expect(new Set(cells.map((cell) => Math.round(cell.y))).size).toBeGreaterThan(1);
  for (const cell of cells) expect(cell.x + cell.width).toBeLessThanOrEqual(group.x + group.width + 1);
});

test("[molecules.stat.targets] className and data-testid reach the root that carries the meaning", async ({ page }) => {
  await open(page);
  expect(await page.getByTestId("stat-group").evaluate((element) => element.tagName)).toBe("DL");
  expect(await page.getByTestId("stat-md").evaluate((element) => element.tagName)).toBe("DL");
});
