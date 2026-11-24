import { expect, test, type Page } from "@playwright/test";

import { DOC_GROUPS, docSlug } from "../../app/src/site/site-core";
import { pageErrors } from "../support/console";
import { settled } from "../support/crawl";

const SLUGS = DOC_GROUPS.flatMap((group) => group.docs.map((doc) => docSlug(group.id, doc)));
const pathOf = (slug: string) => (slug === "" ? "/docs" : `/docs/${slug}`);

type Link = { href: string; text: string };
const linksOf = (page: Page): Promise<Link[]> =>
  page.getByTestId("prose").locator("a[href]").evaluateAll((anchors) => (anchors as HTMLAnchorElement[]).map((anchor) => ({ href: anchor.getAttribute("href")!, text: anchor.textContent ?? "" })));

const hasId = (page: Page, id: string) => page.evaluate((id) => document.getElementById(id) !== null, id);

test("[app.docs.links-resolve] every link a docs page draws resolves: a doc link to a manifest page, an anchor to an id that exists, an app link to a page that keeps its path and has a heading", async ({ page }) => {
  test.setTimeout(180_000);
  const errors = pageErrors(page);
  const appTargets = new Map<string, string>();
  const anchors: { from: string; to: string; hash: string }[] = [];
  for (const slug of SLUGS) {
    const from = pathOf(slug);
    await page.goto(from);
    await settled(page);
    for (const { href, text } of await linksOf(page)) {
      const at = `${from}: "${text}" → ${href}`;
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) continue;
      if (href.startsWith("#")) expect(await hasId(page, decodeURIComponent(href.slice(1))), `${at} lands on an id of its own page`).toBe(true);
      else {
        const [path = "", hash = ""] = href.split("#");
        expect(path.startsWith("/"), `${at} is an absolute app path`).toBe(true);
        if (path === "/docs" || path.startsWith("/docs/")) {
          expect(SLUGS, `${at} names a docs page`).toContain(path === "/docs" ? "" : path.slice("/docs/".length));
          if (hash) anchors.push({ from, to: path, hash: decodeURIComponent(hash) });
        } else appTargets.set(path, at);
      }
    }
  }
  expect(errors).toEqual([]);
  const wanted = new Map<string, typeof anchors>();
  for (const link of anchors) wanted.set(link.to, [...(wanted.get(link.to) ?? []), link]);
  for (const [to, links] of wanted) {
    await page.goto(to);
    await settled(page);
    for (const { from, hash } of links) expect(await hasId(page, hash), `${from} → ${to}#${hash} lands on an id`).toBe(true);
  }
  expect(appTargets.size).toBeGreaterThan(0);
  for (const [path, at] of appTargets) {
    await page.goto(path);
    await settled(page);
    expect(new URL(page.url()).pathname, `${at} keeps its path`).toBe(path);
    await expect(page.getByRole("heading", { level: 1 }).first(), `${at} has an h1`).toBeVisible();
  }
});

const contentsOf = (page: Page) => page.getByTestId("docs-contents");

const contentsHold = async (page: Page, name: string) => {
  await page.goto("/docs/get-started/install");
  await settled(page);
  const list = contentsOf(page);
  await expect(page.getByRole("navigation", { name })).toBeVisible();
  const links = await list.locator("a").evaluateAll((anchors) => (anchors as HTMLAnchorElement[]).map((anchor) => ({ id: decodeURIComponent(anchor.hash.slice(1)), text: anchor.textContent ?? "" })));
  const headings = await page.getByTestId("prose").locator("h2").evaluateAll((nodes) => nodes.map((node) => ({ id: node.id, text: Array.from(node.childNodes).filter((child) => child.nodeType === Node.TEXT_NODE || (child as Element).tagName !== "A").map((child) => child.textContent).join("") })));
  expect(links.length).toBeGreaterThanOrEqual(4);
  expect(links, "the list is the h2 headings of the body, in order").toEqual(headings);
  for (const { id } of links) expect(await hasId(page, id), `#${id} exists`).toBe(true);
  await list.locator("a").nth(2).click();
  await expect(page).toHaveURL(new RegExp(`#${encodeURIComponent(links[2]!.id)}$|#${links[2]!.id}$`));
};

test("[app.docs.contents] a page with four or more h2 headings lists them above the body as links to the ids the body gives, and a shorter page has no list", async ({ page }) => {
  await contentsHold(page, "이 페이지의 목차");
  await page.goto("/docs/primitives/element");
  await settled(page);
  await expect(contentsOf(page)).toHaveCount(0);
  await page.goto("/docs");
  await settled(page);
  await expect(contentsOf(page)).toHaveCount(0);
});

test.describe("English", () => {
  test.use({ locale: "en-US" });

  test("[app.docs.contents] the list reads the English body and carries an English name", async ({ page }) => {
    await contentsHold(page, "Contents of this page");
    await expect(contentsOf(page).locator("a").first()).not.toHaveText(/[가-힣]/);
  });

  test("[app.docs.pager] the English site names the neighbours by their English titles", async ({ page }) => {
    await page.goto("/docs/get-started/install");
    await settled(page);
    const nav = page.getByRole("navigation", { name: "Previous and next page" });
    await expect(nav.getByTestId("docs-pager-previous")).toContainText("Philosophy");
    await expect(nav.getByTestId("docs-pager-next")).toContainText("Theming");
  });
});

test("[app.docs.pager] the end of each page links to the docs before and after it in the sidebar order, the first has only a next and the last only a previous", async ({ page }) => {
  const nav = page.getByRole("navigation", { name: "이전 · 다음 문서" });
  const last = SLUGS.length - 1;
  for (const index of [0, 1, last]) {
    await page.goto(pathOf(SLUGS[index]!));
    await settled(page);
    const hrefs = await nav.locator("a").evaluateAll((anchors) => (anchors as HTMLAnchorElement[]).map((anchor) => anchor.getAttribute("href")));
    const expected = [SLUGS[index - 1], SLUGS[index + 1]].filter((slug) => slug !== undefined).map((slug) => pathOf(slug));
    expect(hrefs, SLUGS[index]).toEqual(expected);
    expect(hrefs.length).toBe(index === 0 || index === last ? 1 : 2);
  }
  await page.goto(pathOf(SLUGS[1]!));
  await settled(page);
  await nav.getByTestId("docs-pager-next").click();
  await expect(page).toHaveURL(pathOf(SLUGS[2]!));
  await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
});

test("[app.docs.anchors] a heading shows its # link on hover and on focus, and the heading does not move", async ({ page }) => {
  await page.goto("/docs/get-started/install");
  await settled(page);
  const heading = page.getByTestId("prose").locator("h2").nth(1);
  const link = heading.getByTestId("prose-anchor");
  await expect(link).toHaveCSS("opacity", "0");
  const before = await heading.boundingBox();
  await heading.hover();
  await expect(link).toHaveCSS("opacity", "1");
  const after = await heading.boundingBox();
  expect({ width: after?.width, height: after?.height }).toEqual({ width: before?.width, height: before?.height });
  await page.mouse.move(0, 0);
  await link.focus();
  await expect(link).toHaveCSS("opacity", "1");
  await link.press("Enter");
  await expect(page).toHaveURL(new RegExp(`#${encodeURIComponent((await heading.getAttribute("id"))!)}$`));
});

test("[app.docs.code-copy] a code block copies its text with a button that appears on hover and says it copied", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "clipboard permissions are a chromium grant");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/docs/get-started/install");
  await settled(page);
  const block = page.getByTestId("prose-code").first();
  const button = block.getByRole("button", { name: "코드 복사" });
  await expect(button).toHaveCSS("opacity", "0");
  await block.hover();
  await expect(button).toHaveCSS("opacity", "1");
  const expected = await block.locator("pre").evaluate((pre) => (pre.textContent ?? "").replace(/\n$/, ""));
  await button.click();
  await expect(button).toHaveText("복사됨");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
});
