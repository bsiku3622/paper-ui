import { readFileSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";

import { demos } from "../support/harness";

const WIDTHS = [1440, 390];
const EXTRA_ROUTES = 2;
const SINGLE_SCREEN = new Set(["doodle"]);

const APP_IDS = [...readFileSync(new URL("../../demos/src/apps/registry.ts", import.meta.url), "utf8").matchAll(/\bid: "([\w-]+)"/g)].map((match) => match[1]!);

const sideways = (page: Page) =>
  page.evaluate(() =>
    Math.max(
      document.documentElement.scrollWidth - document.documentElement.clientWidth,
      document.body.scrollWidth - document.body.clientWidth,
    ),
  );

const innerRoutes = async (page: Page, id: string) => {
  const root = `/demos/${id}`;
  const paths = await page.locator("a[href]").evaluateAll((anchors) =>
    (anchors as HTMLAnchorElement[]).filter((anchor) => anchor.origin === location.origin).map((anchor) => anchor.pathname.replace(/(.)\/$/, "$1")),
  );
  return [...new Set(paths)].filter((path) => path.startsWith(`${root}/`)).slice(0, EXTRA_ROUTES);
};

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme, baseURL: demos() });

    for (const id of APP_IDS) {
      test(`${id}: the root and two routes draw in ${colorScheme} at 1440 and 390 with no console error and no sideways scroll`, async ({ page }) => {
        test.setTimeout(120_000);
        const errors: string[] = [];
        const warnings: string[] = [];
        page.on("pageerror", (error) => errors.push(`${page.url()} ${error.message}`));
        page.on("console", (message) => {
          if (message.type() === "error") errors.push(`${page.url()} ${message.text()}`);
          if (message.type() === "warning") warnings.push(`${page.url()} ${message.text()}`);
        });
        const visit = async (route: string) => {
          await page.goto(route);
          await expect(page.getByRole("main").first(), `${route} draws its main`).toBeVisible();
          return route;
        };
        let routes = [`/demos/${id}/`];
        for (const width of WIDTHS) {
          await page.setViewportSize({ width, height: 900 });
          for (let index = 0; index < routes.length; index += 1) {
            const route = routes[index]!;
            await visit(route);
            if (index === 0 && routes.length === 1) {
              routes = [...routes, ...(await innerRoutes(page, id))];
              expect(routes.length, `${id} links a route besides its root`).toBeGreaterThan(SINGLE_SCREEN.has(id) ? 0 : 1);
            }
            expect(await sideways(page), `${route} at ${width}`).toBeLessThanOrEqual(0);
          }
        }
        expect(errors).toEqual([]);
        expect(warnings).toEqual([]);
      });
    }
  });
}
