import { expect, test } from "@playwright/test";

import { DOC_GROUPS, docSlug } from "../../app/src/site/site-core";
import { pageErrors } from "../support/console";
import { settled } from "../support/crawl";

test("former palette and tokens routes land on the Color foundation", async ({ page }) => {
  for (const route of ["/playground/palette", "/playground/tokens", "/playground/foundations"]) {
    await page.goto(route);
    await expect(page).toHaveURL(/\/playground\/foundations\/color$/);
  }
});

test("the slugs of the renamed primitives land on their new pages", async ({ page }) => {
  const renamed = { toggleable: "selectable", "toggle-group": "selectable-group", overlay: "floating", hoverable: "surface" };
  for (const [old, current] of Object.entries(renamed)) {
    await page.goto(`/playground/${old}`);
    await expect(page).toHaveURL(new RegExp(`/playground/${current}$`));
  }
});

test("an unknown path shows the not-found page with its status in the title, and a missing doc slug does too, inside the docs sidebar", async ({ page }) => {
  await page.goto("/no/such/page");
  await expect(page).toHaveURL(/\/no\/such\/page$/);
  await expect(page).toHaveTitle("404 페이지를 찾을 수 없습니다 — paper-ui");
  await expect(page.getByRole("main").getByRole("heading", { level: 1, name: "페이지를 찾을 수 없습니다" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: "문서 읽기" })).toHaveAttribute("href", "/docs");
  await expect(page.getByRole("main").getByRole("link", { name: "플레이그라운드 살펴보기" })).toHaveAttribute("href", "/playground");
  await page.goto("/docs/no-such-doc");
  await expect(page).toHaveURL(/\/docs\/no-such-doc$/);
  await expect(page).toHaveTitle("404 페이지를 찾을 수 없습니다 — paper-ui");
  await expect(page.getByTestId("not-found")).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "플레이그라운드 살펴보기" }).click();
  await expect(page).toHaveURL(/\/playground$/);
  await expect(page).toHaveTitle("플레이그라운드 — paper-ui");
});

test.describe("in English", () => {
  test.use({ locale: "en-US" });
  test("the not-found page speaks English", async ({ page }) => {
    await page.goto("/no/such/page");
    await expect(page).toHaveTitle("404 Page not found — paper-ui");
    await expect(page.getByRole("main").getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
    await expect(page.getByRole("main").getByRole("link", { name: "Read the docs" })).toHaveAttribute("href", "/docs");
  });
});

test("the not-found page takes focus on arrival from a client-side navigation, and the former slugs still redirect", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => { window.history.pushState({}, "", "/missing"); window.dispatchEvent(new PopStateEvent("popstate")); });
  await expect(page.getByTestId("not-found")).toBeVisible();
  await expect(page.getByRole("main")).toBeFocused();
  await page.goto("/playground/iconbutton");
  await expect(page).toHaveURL(/\/playground\/icon-button$/);
});

test("the docs sidebar lists the groups of DOC_GROUPS in order, one link per doc", async ({ page }) => {
  await page.goto("/docs");
  const sidebar = page.getByRole("navigation", { name: "문서 목차" });
  await expect(sidebar.getByRole("link")).toHaveCount(DOC_GROUPS.reduce((total, group) => total + group.docs.length, 0));
  const labels = DOC_GROUPS.map((group) => group.ko).filter(Boolean);
  expect((await sidebar.innerText()).split("\n").filter((line) => labels.includes(line))).toEqual(labels);
});

test("[foundations.typography.code-breaking] a table wider than the docs column scrolls inside its wrapper and leaves the page alone", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/docs/atoms/states");
  const wrapper = page.getByTestId("prose-table").filter({ hasText: "링 주인" }).first();
  await expect(wrapper).toBeVisible();
  const { pageOverflow, wrapperOverflow } = await wrapper.evaluate((element) => ({
    pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    wrapperOverflow: element.scrollWidth - element.clientWidth,
  }));
  expect(pageOverflow).toBe(0);
  expect(wrapperOverflow).toBeGreaterThan(0);
});

const SMOKE = ["/", "/demo", "/docs", "/docs/get-started/install", "/playground", "/playground/button", "/playground/foundations/color"];

test("[app.routes.every-route] every route of the site map, the docs manifest and the Playground sidebar draws its h1 in main, reports no error and does not overflow at 390", async ({ page }, info) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = pageErrors(page);
  await page.goto("/playground");
  await settled(page);
  const sidebar = await page.locator('a[href^="/playground/"]').evaluateAll((anchors) => (anchors as HTMLAnchorElement[]).map((anchor) => anchor.pathname));
  const docs = DOC_GROUPS.flatMap((group) => group.docs.map((doc) => docSlug(group.id, doc))).map((slug) => (slug === "" ? "/docs" : `/docs/${slug}`));
  const all = [...new Set(["/", "/demo", "/playground", ...docs, ...sidebar])];
  expect(all.length, "the manifests list the site").toBeGreaterThan(60);
  for (const route of info.project.name === "chromium-dark" ? SMOKE : all) {
    await page.goto(route);
    await settled(page);
    expect(new URL(page.url()).pathname, `${route} is not redirected`).toBe(route);
    const h1 = route === "/demo" ? page.getByRole("heading", { level: 1 }) : page.getByRole("main").getByRole("heading", { level: 1 });
    await expect(h1.first(), `${route} has an h1`).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${route} overflows at 390`).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});
