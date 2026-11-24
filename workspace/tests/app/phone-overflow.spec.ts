import { expect, test } from "@playwright/test";

const PHONE = { width: 390, height: 844 };
const PAGES = ["/playground/button", "/playground/foundations/layout", "/playground", "/docs/foundations/color"];
// The Overview boards (Boards.tsx) belong to no phone fix yet.
const KNOWN_EXCEPTIONS: string[] = ["boards_scroller", "정렬 (Field"];

test.use({ viewport: PHONE });

for (const path of PAGES) {
  test(`every sideways scroll box on ${path} at phone width can be reached by keyboard`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const unreachable = await page.evaluate((known) => {
      const describe = (element: Element) => `${element.tagName.toLowerCase()}.${String(element.className).split(" ")[0]} | ${element.textContent?.slice(0, 40)}`;
      return Array.from(document.querySelectorAll("*"))
        .filter((element) => {
          const { overflowX } = getComputedStyle(element);
          return (overflowX === "auto" || overflowX === "scroll") && element.scrollWidth > element.clientWidth && element.tagName !== "HTML" && element.tagName !== "BODY";
        })
        .filter((element) => !((element as HTMLElement).tabIndex >= 0 || element.getAttribute("role") === "region"))
        .map(describe)
        .filter((name) => !known.some((entry) => name.includes(entry)));
    }, KNOWN_EXCEPTIONS);
    expect(unreachable).toEqual([]);
  });
}

test("the variant sheet on /playground/field is a focusable region at phone width", async ({ page }) => {
  await page.goto("/playground/field");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("[data-testid=variant-sheet] [role=region]")).toHaveCount(1);
});
