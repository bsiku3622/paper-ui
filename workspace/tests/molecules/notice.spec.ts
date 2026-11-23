import { expect, test, type Page } from "@playwright/test";

import { NOTICE_TONES } from "../../packages/paper-ui/src/tokens/colors";
import { colors, contrast, over } from "../support/contrast";
import { openHarness } from "../support/harness";
import { tab } from "../support/keyboard";

const open = (page: Page) => openHarness(page, "molecules", { part: "notice" });

const ROLE = { neutral: null, info: "status", success: "status", warning: "status", error: "alert" } as const;

test("[molecules.notice.role] each tone carries the role the docs name, from the real DOM", async ({ page }) => {
  await open(page);
  for (const tone of NOTICE_TONES) expect(await page.getByTestId(`notice-${tone}`).getAttribute("role"), tone).toBe(ROLE[tone]);
  expect(await page.getByTestId("notice-off").getAttribute("role")).toBeNull();
  await expect(page.getByRole("alert")).toHaveCount(1);
  await expect(page.getByRole("status")).toHaveCount(4);
});

test("[molecules.notice.tone-spoken] the tone word is in the accessible text, and the icon is hidden", async ({ page }) => {
  await open(page);
  for (const [tone, word] of [["info", "Information"], ["success", "Success"], ["warning", "Warning"], ["error", "Error"]] as const) {
    const notice = page.getByTestId(`notice-${tone}`);
    await expect(notice).toHaveText(`${word}: ArchiveThe archive was refreshed.Retry`);
    expect(await notice.locator("svg").getAttribute("aria-hidden"), tone).toBe("true");
  }
  await expect(page.getByTestId("notice-neutral")).not.toContainText("Information");
  await expect(page.getByTestId("notice-neutral").locator("svg")).toHaveCount(0);
});

test("[molecules.notice.slots] the action is reachable with Tab and fires with Enter", async ({ page }) => {
  await open(page);
  await page.getByTestId("notice-neutral-action").evaluate((element) => {
    (window as unknown as { __pressed: string[] }).__pressed = [];
    element.addEventListener("click", () => (window as unknown as { __pressed: string[] }).__pressed.push("neutral"));
  });
  await tab(page);
  await expect(page.getByTestId("notice-neutral-action")).toBeFocused();
  await page.keyboard.press("Enter");
  expect(await page.evaluate(() => (window as unknown as { __pressed: string[] }).__pressed)).toEqual(["neutral"]);
  await tab(page);
  await expect(page.getByTestId("notice-info-action")).toBeFocused();
});

test("[molecules.notice.slots] a long text wraps inside 360 px with no sideways scroll, the action and icon staying put", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await open(page);
  const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(scroll).toBeLessThanOrEqual(client);
  const box = await page.getByTestId("notice-narrow").boundingBox();
  const notice = await page.getByTestId("notice-long").boundingBox();
  expect(notice!.width).toBeLessThanOrEqual(box!.width);
  const icon = await page.getByTestId("notice-long").locator("svg").boundingBox();
  const text = await page.getByTestId("notice-long").getByText("Out of date", { exact: true }).boundingBox();
  const action = await page.getByTestId("notice-long").getByRole("button").boundingBox();
  expect(Math.abs(icon!.y + icon!.height / 2 - (text!.y + text!.height / 2))).toBeLessThanOrEqual(2);
  expect(action!.x + action!.width).toBeLessThanOrEqual(notice!.x + notice!.width);
  expect(action!.x).toBeGreaterThanOrEqual(notice!.x);
});

test("[molecules.notice.slots] in a right-to-left page the icon sits at the right and the action at the left", async ({ page }) => {
  await open(page);
  await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
  const notice = (await page.getByTestId("notice-info").boundingBox())!;
  const icon = (await page.getByTestId("notice-info").locator("svg").boundingBox())!;
  const action = (await page.getByTestId("notice-info-action").boundingBox())!;
  expect(icon.x + icon.width).toBeGreaterThan(notice.x + notice.width / 2);
  expect(action.x + action.width).toBeLessThan(notice.x + notice.width / 2);
});

for (const scheme of ["light", "dark"] as const) {
  test(`[molecules.notice.paint] in ${scheme}, the text stands 4.5:1 off the tint for all five tones`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page);
    const ground = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    for (const tone of NOTICE_TONES) {
      const notice = page.getByTestId(`notice-${tone}`);
      const { background } = await colors(notice);
      const face = over(background, ground);
      const ink = await colors(notice.getByText("The archive was refreshed."));
      expect(contrast(ink.color, face), `${scheme} ${tone} text`).toBeGreaterThanOrEqual(4.5);
      const title = await colors(notice.getByText("Archive", { exact: true }));
      expect(contrast(title.color, face), `${scheme} ${tone} title`).toBeGreaterThanOrEqual(4.5);
    }
  });
}

test("[molecules.notice.paint] has no shadow", async ({ page }) => {
  await open(page);
  for (const tone of NOTICE_TONES) expect(await page.getByTestId(`notice-${tone}`).evaluate((element) => getComputedStyle(element).boxShadow), tone).toBe("none");
});
