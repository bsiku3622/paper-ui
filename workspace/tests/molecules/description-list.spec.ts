import { expect, test, type Page } from "@playwright/test";

import { openHarness } from "../support/harness";

const open = (page: Page) => openHarness(page, "molecules", { part: "description-list" });

const LONG = "3f9a62c1-7be4-4c10-9d15-0a2b8e4cf7d1-quarterly-summary-third-revision-reviewed";

test("[molecules.description-list.semantics] is a dl of div groups, each a dt then a dd", async ({ page }) => {
  await open(page);
  for (const id of ["description-rows", "description-plain", "description-grid", "description-truncated"]) {
    const list = page.getByTestId(id);
    expect(await list.evaluate((element) => element.tagName), id).toBe("DL");
    const shapes = await list.evaluate((element) => [...element.children].map((child) => [child.tagName, ...[...child.children].map((part) => part.tagName)].join(" ")));
    expect(new Set(shapes), id).toEqual(new Set(["DIV DT DD"]));
  }
  await expect(page.getByTestId("description-rows").getByRole("term")).toHaveCount(4);
  await expect(page.getByTestId("description-rows").getByRole("definition")).toHaveCount(4);
});

test("[molecules.description-list.layouts] rows has a line between rows and none after the last, and none without dividers", async ({ page }) => {
  await open(page);
  const lines = (id: string) => page.getByTestId(id).evaluate((list) => [...list.children].map((row) => getComputedStyle(row).borderBlockStartWidth));
  expect(await lines("description-rows")).toEqual(["0px", "1px", "1px", "1px"]);
  expect(await page.getByTestId("description-rows").evaluate((list) => [...list.children].map((row) => getComputedStyle(row).borderBlockEndWidth))).toEqual(["0px", "0px", "0px", "0px"]);
  expect(await lines("description-plain")).toEqual(["0px", "0px"]);
  expect(await page.getByTestId("description-row").count()).toBe(4);
});

test("[molecules.description-list.layouts] rows puts the label in a column of labelWidth, with the value beside it", async ({ page }) => {
  await open(page);
  for (const row of await page.getByTestId("description-row").all()) {
    const label = (await row.getByRole("term").boundingBox())!;
    const value = (await row.getByRole("definition").boundingBox())!;
    expect(Math.round(label.width)).toBe(160);
    expect(value.x).toBeGreaterThan(label.x + label.width);
    expect(Math.abs(value.y - label.y)).toBeLessThanOrEqual(1);
  }
  const plain = (await page.getByTestId("description-plain").getByRole("term").first().boundingBox())!;
  expect(Math.round(plain.width)).toBe(108);
});

test("[molecules.description-list.layouts] grid puts the value under its label in cells of at least min, with no line", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 800 });
  await open(page);
  const cells = page.getByTestId("description-cell");
  for (const cell of await cells.all()) {
    const label = (await cell.getByRole("term").boundingBox())!;
    const value = (await cell.getByRole("definition").boundingBox())!;
    expect(value.y).toBeGreaterThan(label.y + label.height - 1);
    expect((await cell.boundingBox())!.width).toBeGreaterThanOrEqual(240);
    expect(await cell.evaluate((element) => getComputedStyle(element).borderBlockStartWidth)).toBe("0px");
  }
  const first = (await cells.nth(0).boundingBox())!;
  const second = (await cells.nth(1).boundingBox())!;
  expect(Math.abs(first.y - second.y)).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 360, height: 800 });
  const narrow = (await cells.nth(1).boundingBox())!;
  expect(narrow.y).toBeGreaterThan(first.y + first.height - 1);
});

test("[molecules.description-list.label-ink] the label is body text in a different ink from the value", async ({ page }) => {
  await open(page);
  const row = page.getByTestId("description-row").first();
  const label = await row.getByRole("term").evaluate((element) => ({ color: getComputedStyle(element).color, size: getComputedStyle(element).fontSize }));
  const value = await row.getByRole("definition").evaluate((element) => ({ color: getComputedStyle(element).color, size: getComputedStyle(element).fontSize }));
  expect(label.size).toBe(value.size);
  expect(label.color).not.toBe(value.color);
});

test("[molecules.description-list.truncate] a truncated value keeps its text in title, ends in an ellipsis and does not widen the list", async ({ page }) => {
  await open(page);
  const value = page.getByTestId("description-long").getByRole("definition");
  expect(await value.getAttribute("title")).toBe(LONG);
  expect(await value.evaluate((element) => ({ scroll: element.scrollWidth, client: element.clientWidth, overflow: getComputedStyle(element).textOverflow }))).toMatchObject({ overflow: "ellipsis" });
  expect(await value.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  const narrow = (await page.getByTestId("description-narrow").boundingBox())!;
  const list = (await page.getByTestId("description-truncated").boundingBox())!;
  expect(list.width).toBeLessThanOrEqual(narrow.width);
});

test("[molecules.description-list.targets] className and data-testid land on the dl and the row div, which carry the meaning too", async ({ page }) => {
  await open(page);
  expect(await page.getByTestId("description-rows").evaluate((element) => element.tagName)).toBe("DL");
  expect(await page.getByTestId("description-row").first().evaluate((element) => element.tagName)).toBe("DIV");
});

test("[molecules.description-list.layouts] has no sideways scroll at 360", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await open(page);
  const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(scroll).toBeLessThanOrEqual(client);
});
