import { expect, test, type Page } from "@playwright/test";

import { ROLE_SPEC, TYPOGRAPHY_SOURCE } from "../../packages/paper-ui/src/tokens/typography";
import { openHarness } from "../support/harness";
import { tab } from "../support/keyboard";

const open = (page: Page) => openHarness(page, "molecules", { part: "page-header" });

const fontSize = (key: keyof typeof TYPOGRAPHY_SOURCE.fontSize) => `${TYPOGRAPHY_SOURCE.fontSize[key]}px`;

test("[molecules.page-header.heading] each header has one heading, of the element the level or titleAs names", async ({ page }) => {
  await open(page);
  for (const [id, tag] of [["page-header", "H1"], ["section-header", "H2"], ["bare-header", "H1"], ["h3-header", "H3"]] as const) {
    const headings = page.getByTestId(id).locator("h1,h2,h3,h4,h5,h6");
    await expect(headings, id).toHaveCount(1);
    expect(await headings.evaluate((element) => element.tagName), id).toBe(tag);
  }
  expect(await page.getByTestId("page-header").evaluate((element) => element.tagName)).toBe("HEADER");
  expect(await page.getByTestId("section-header").evaluate((element) => element.tagName)).toBe("DIV");
});

test("[molecules.page-header.levels] the title is drawn in the title role for page and the heading role for section", async ({ page }) => {
  await open(page);
  const style = (id: string) => page.getByTestId(id).locator("h1,h2,h3").evaluate((element) => ({ size: getComputedStyle(element).fontSize, weight: getComputedStyle(element).fontWeight }));
  expect(await style("page-header")).toEqual({ size: fontSize(ROLE_SPEC.title.size as "24"), weight: String(TYPOGRAPHY_SOURCE.weight[ROLE_SPEC.title.weight]) });
  expect(await style("section-header")).toEqual({ size: fontSize(ROLE_SPEC.heading.size as "20"), weight: String(TYPOGRAPHY_SOURCE.weight[ROLE_SPEC.heading.weight]) });
  expect(await style("h3-header")).toEqual(await style("section-header"));
});

test("[molecules.page-header.order] the slots stand in reading order on screen and the tab order is back, then the actions", async ({ page }) => {
  await open(page);
  const header = page.getByTestId("page-header");
  const boxes = await Promise.all([
    header.getByTestId("page-back"),
    header.getByText("Library"),
    header.getByRole("heading"),
    header.getByText("Everything saved so far, in one place."),
    header.getByText("Updated today"),
  ].map(async (locator) => (await locator.boundingBox())!));
  for (let index = 1; index < boxes.length; index += 1) expect(boxes[index]!.y, String(index)).toBeGreaterThan(boxes[index - 1]!.y);
  const actions = (await header.getByTestId("page-create").boundingBox())!;
  const title = (await header.getByRole("heading").boundingBox())!;
  expect(actions.x).toBeGreaterThan(title.x + title.width);
  await tab(page);
  await expect(page.getByTestId("page-back")).toBeFocused();
  await tab(page);
  await expect(page.getByTestId("page-export")).toBeFocused();
  await tab(page);
  await expect(page.getByTestId("page-create")).toBeFocused();
});

test("[molecules.page-header.narrow] at 360 the actions drop below the text and nothing scrolls sideways", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await open(page);
  const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(scroll).toBeLessThanOrEqual(client);
  const header = page.getByTestId("page-header");
  const meta = (await header.getByText("Updated today").boundingBox())!;
  const edge = (await header.boundingBox())!;
  for (const id of ["page-export", "page-create"]) {
    const box = (await page.getByTestId(id).boundingBox())!;
    expect(box.y, id).toBeGreaterThanOrEqual(meta.y + meta.height);
    expect(box.x, id).toBeGreaterThanOrEqual(edge.x);
    expect(box.x + box.width, id).toBeLessThanOrEqual(edge.x + edge.width);
  }
});

test("[molecules.page-header.narrow] at 1440 the actions stand at the end, level with the bottom of the text", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const header = (await page.getByTestId("page-header").boundingBox())!;
  const create = (await page.getByTestId("page-create").boundingBox())!;
  const meta = (await page.getByTestId("page-header").getByText("Updated today").boundingBox())!;
  expect(create.x + create.width).toBeGreaterThan(header.x + header.width - 2);
  expect(create.y + create.height).toBeLessThanOrEqual(meta.y + meta.height + 1);
});

test("[molecules.page-header.targets] className and data-testid reach the same root the ref does", async ({ page }) => {
  await open(page);
  await expect(page.getByTestId("bare-header")).toHaveCount(1);
  expect(await page.getByTestId("bare-header").evaluate((element) => element.tagName)).toBe("HEADER");
});

test("[molecules.page-header.narrow] in a 360 px box the actions wrap below the text and stay inside the box", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const box = (await page.getByTestId("ph-narrow").boundingBox())!;
  const meta = (await page.getByTestId("narrow-header").getByText("Updated today").boundingBox())!;
  const create = (await page.getByTestId("narrow-create").boundingBox())!;
  expect(create.y).toBeGreaterThanOrEqual(meta.y + meta.height);
  expect(create.x + create.width).toBeLessThanOrEqual(box.x + box.width);
});
