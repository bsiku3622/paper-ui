import { expect, test, type Page } from "@playwright/test";

import { pageErrors } from "../support/console";
import { settled } from "../support/crawl";

const WIDTHS = [1440, 390] as const;

const palette = (page: Page) => page.getByTestId("search-palette");
const input = (page: Page) => palette(page).getByRole("combobox");
const options = (page: Page) => page.getByTestId("search-option");
const opener = (page: Page) => page.getByTestId("search-button");

const open = async (page: Page, route = "/playground/button") => {
  await page.goto(route);
  await settled(page);
  await page.keyboard.press("Control+k");
  await expect(palette(page)).toBeVisible();
};

const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const width of WIDTHS) {
  test.describe(`at ${width}`, () => {
    test.use({ viewport: { width, height: 900 } });

    test("[app.shell.search] Ctrl+K opens the palette with the field focused, Escape closes it and returns focus to the header button", async ({ page }) => {
      const errors = pageErrors(page);
      await page.goto("/playground/button");
      await settled(page);
      await opener(page).focus();
      await page.keyboard.press("Control+k");
      await expect(palette(page)).toBeVisible();
      await expect(input(page)).toBeFocused();
      await expect(input(page)).toHaveAccessibleName("검색 / Search");
      expect(await sideways(page)).toBe(0);
      await page.keyboard.press("Escape");
      await expect(palette(page)).toBeHidden();
      await expect(opener(page)).toBeFocused();
      await opener(page).click();
      await expect(palette(page)).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(opener(page)).toBeFocused();
      expect(errors).toEqual([]);
    });

    test("[app.shell.search] typing \"bord\" lists a border role, and ArrowDown then Enter goes there", async ({ page }) => {
      const errors = pageErrors(page);
      await open(page);
      await input(page).fill("bord");
      await expect(options(page).first()).toHaveText(/^border\./);
      expect(await sideways(page)).toBe(0);
      await page.keyboard.press("ArrowDown");
      await expect(options(page).nth(1)).toHaveAttribute("aria-selected", "true");
      const name = (await options(page).nth(1).innerText()).split("\n")[0]!;
      expect(name).toMatch(/^border\./);
      await page.keyboard.press("Enter");
      await expect(palette(page)).toBeHidden();
      await expect(page).toHaveURL(new RegExp(`/playground/foundations/color#role-${name.replace(".", "\\.")}$`));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Color");
      await expect(page.locator(`[id="role-${name}"]`)).toBeInViewport();
      expect(errors).toEqual([]);
    });

    test("[app.shell.search] a name or an alias finds its page, in both languages", async ({ page }) => {
      await open(page);
      await input(page).fill("modal");
      await expect(options(page).first()).toContainText("Dialog");
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/\/playground\/dialog$/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dialog");
      await page.keyboard.press("Control+k");
      await input(page).fill("토글");
      await expect(options(page).first()).toContainText("Switch");
      await input(page).fill("달력");
      await page.keyboard.press("End");
      await expect(options(page).last()).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("Home");
      await expect(options(page).first()).toHaveAttribute("aria-selected", "true");
    });

    test("[app.shell.search] a click goes to the page, a docs title is found, and the empty field lists the last picks", async ({ page }) => {
      await open(page);
      await input(page).fill("philosophy");
      await expect(palette(page).getByRole("group", { name: "문서" })).toBeVisible();
      await options(page).first().click();
      await expect(palette(page)).toBeHidden();
      await expect(page).toHaveURL(/\/docs\/get-started\/philosophy$/);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await page.keyboard.press("Control+k");
      await expect(palette(page).getByRole("group", { name: "최근" })).toBeVisible();
      await expect(options(page).first()).toContainText("philosophy", { ignoreCase: true });
    });

    test("[app.shell.search] nothing found says so, and the plain slash opens only outside a field", async ({ page }) => {
      await page.goto("/playground/button");
      await settled(page);
      await page.keyboard.press("/");
      await expect(palette(page)).toBeVisible();
      await input(page).fill("zzzzqq");
      await expect(palette(page)).toContainText("맞는 항목이 없습니다");
      await input(page).fill("a/b");
      await expect(input(page)).toHaveValue("a/b");
      await page.keyboard.press("Escape");
      await expect(palette(page)).toBeHidden();
    });

    test("[app.shell.search] Meta+K and the K key of a non-Latin layout open the palette, and an Enter that commits composition picks nothing", async ({ page }) => {
      await page.goto("/playground/button");
      await settled(page);
      await page.keyboard.press("Meta+k");
      await expect(palette(page)).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(palette(page)).toBeHidden();
      await page.evaluate(() => document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "ㅏ", code: "KeyK", ctrlKey: true, bubbles: true, cancelable: true })));
      await expect(palette(page)).toBeVisible();
      await input(page).fill("modal");
      await expect(options(page).first()).toContainText("Dialog");
      await input(page).evaluate((element) => element.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true, cancelable: true })));
      await expect(palette(page)).toBeVisible();
      await expect(page).toHaveURL(/\/playground\/button$/);
    });

    test("[app.shell.search] the palette still works when localStorage throws", async ({ page }) => {
      await page.addInitScript(() => {
        const get = Storage.prototype.getItem;
        const set = Storage.prototype.setItem;
        Storage.prototype.getItem = function (key: string) { if (key === "paper-site:search-recent") throw new Error("blocked"); return get.call(this, key); };
        Storage.prototype.setItem = function (key: string, value: string) { if (key === "paper-site:search-recent") throw new Error("blocked"); set.call(this, key, value); };
      });
      await open(page);
      await expect(palette(page)).toContainText("입력하세요");
      await input(page).fill("modal");
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/\/playground\/dialog$/);
    });
  });
}

test("[app.shell.search] the English site names the field and the groups in English", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("paper-ui-site:locale", "en"));
  await open(page);
  await expect(input(page)).toHaveAttribute("placeholder", "Name, alias or doc title");
  await input(page).fill("bord");
  await expect(palette(page).getByRole("group", { name: "Foundations roles" })).toBeVisible();
});
