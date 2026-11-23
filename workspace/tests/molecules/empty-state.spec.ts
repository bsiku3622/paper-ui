import { expect, test, type Page } from "@playwright/test";

import { tokens } from "../../packages/paper-ui/src/tokens";
import { openHarness } from "../support/harness";

const open = (page: Page) => openHarness(page, "molecules", { part: "empty-state" });

const TESTIDS = ["empty-md", "empty-sm", "empty-h3", "empty-div", "empty-panel", "empty-cell"] as const;

test("[molecules.empty-state.semantics] the title element follows titleAs and nothing in the subtree has a role or live attribute", async ({ page }) => {
  await open(page);
  expect(await page.getByTestId("empty-md").locator("> *:not(span):not(div)").first().evaluate((element) => element.tagName)).toBe("P");
  expect(await page.getByTestId("empty-h3").locator("> *").first().evaluate((element) => element.tagName)).toBe("H3");
  expect(await page.getByTestId("empty-div").locator("> *").first().evaluate((element) => element.tagName)).toBe("DIV");
  for (const id of TESTIDS) {
    const found = await page.getByTestId(id).evaluate((root) => [root, ...root.querySelectorAll("*")].filter((element) => element.hasAttribute("role") || [...element.attributes].some((attribute) => attribute.name === "aria-live" || attribute.name === "aria-atomic" || attribute.name === "aria-relevant")).length);
    expect(found, id).toBe(0);
  }
});

test("[molecules.empty-state.sizes] the text is never in the tertiary ink, and sm is smaller than md", async ({ page }) => {
  await open(page);
  const tertiary = await page.evaluate((value) => {
    const probe = document.createElement("span");
    probe.style.color = value;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, tokens.color.ink.tertiary);
  const read = (id: string, text: string) => page.getByTestId(id).getByText(text, { exact: true }).evaluate((element) => ({ color: getComputedStyle(element).color, size: getComputedStyle(element).fontSize }));
  const md = [await read("empty-md", "No drafts yet"), await read("empty-md", "A draft you start shows up here.")];
  const sm = [await read("empty-sm", "No drafts"), await read("empty-sm", "Start one.")];
  for (const found of [...md, ...sm]) expect(found.color).not.toBe(tertiary);
  expect(parseFloat(sm[1]!.size)).toBeLessThan(parseFloat(md[1]!.size));
  expect(parseFloat(sm[0]!.size)).toBeLessThan(parseFloat(md[0]!.size));
});

test("[molecules.empty-state.slots] the action is reachable with Tab and the icon is hidden from assistive technology", async ({ page }) => {
  await open(page);
  await page.keyboard.press("Tab");
  await expect(page.getByTestId("empty-md-action")).toBeFocused();
  expect(await page.getByTestId("empty-md").locator("svg").first().evaluate((svg) => svg.parentElement!.getAttribute("aria-hidden"))).toBe("true");
});

test("[molecules.empty-state.sizes] sm inside a table cell wraps inside 360 px with no sideways scroll", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await open(page);
  const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(scroll).toBeLessThanOrEqual(client);
  const box = (await page.getByTestId("empty-narrow").boundingBox())!;
  const cell = (await page.getByTestId("empty-cell").boundingBox())!;
  const own = await page.getByTestId("empty-cell").evaluate((element) => ({ scroll: element.scrollWidth, client: element.clientWidth }));
  expect(own.scroll).toBeLessThanOrEqual(own.client);
  expect(cell.x).toBeGreaterThanOrEqual(box.x);
  expect(cell.x + cell.width).toBeLessThanOrEqual(box.x + box.width + 1);
});

test("[molecules.empty-state.paint] has no face, line or shadow", async ({ page }) => {
  await open(page);
  for (const id of TESTIDS) {
    const style = await page.getByTestId(id).evaluate((element) => {
      const own = getComputedStyle(element);
      return { shadow: own.boxShadow, background: own.backgroundColor, border: own.borderTopWidth };
    });
    expect(style, id).toEqual({ shadow: "none", background: "rgba(0, 0, 0, 0)", border: "0px" });
  }
});
