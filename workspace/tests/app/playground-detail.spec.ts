import { expect, test, type Page } from "@playwright/test";

import { pageErrors } from "../support/console";
import { chooseProp, openPlayground } from "../support/harness";
import { nativeSelect } from "../support/select";

const select = (page: Page, name: string) => nativeSelect(page.getByRole("combobox", { name, exact: true }));
const segment = (page: Page, name: string) => page.getByRole("radiogroup", { name, exact: true });

test("[app.playground.share-state] the address keeps the controls, a reload shows the same preview, and Copy link copies it", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openPlayground(page, "button", "Button");
  expect(new URL(page.url()).search).toBe("");
  await chooseProp(page, "variant", "soft");
  await expect.poll(() => new URL(page.url()).search).toBe("?c=variant:soft");
  await page.reload();
  await expect(select(page, "variant")).toHaveValue("soft");
  await page.getByRole("button", { name: "링크 복사", exact: true }).click();
  await expect(page.getByRole("button", { name: "복사됨", exact: true }).first()).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(new URL(link).pathname).toBe("/playground/button");
  expect(new URL(link).search).toBe("?c=variant:soft");
  await page.goto(link);
  await expect(select(page, "variant")).toHaveValue("soft");
  await page.getByRole("button", { name: "초기화", exact: true }).click();
  await expect.poll(() => new URL(page.url()).search).toBe("");
});

test("[app.playground.share-state] an address with unknown or invalid values opens the page without a crash and ignores them", async ({ page }) => {
  const errors = pageErrors(page);
  await page.goto("/playground/button?c=variant:nope,unknown:1,size:lg&theme=pink&w=17&dir=up&bg=void");
  await expect(page.getByRole("heading", { name: "Button", exact: true })).toBeVisible();
  await expect(select(page, "size")).toHaveValue("lg");
  await expect(select(page, "variant")).not.toHaveValue("nope");
  await expect.poll(() => new URL(page.url()).search).toBe("?c=size:lg");
  expect(errors).toEqual([]);
});

test("[app.playground.code-imports] with imports on, Copy puts the import line above the printed code, and the setting is remembered", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openPlayground(page, "button", "Button");
  const printed = (await page.getByTestId("code-block").locator("pre").first().innerText()).trim();
  await segment(page, "복사할 내용").getByRole("radio", { name: "가져오기 포함", exact: true }).click();
  await expect(page.getByTestId("code-imports")).toHaveText('import { Button } from "@studio-baeks/paper-ui";');
  await page.getByRole("button", { name: "복사", exact: true }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`import { Button } from "@studio-baeks/paper-ui";\n\n${printed}`);
  await expect(page.getByTestId("code-block").getByRole("status")).toHaveText("복사됨");
  await expect(page.getByTestId("code-block").locator("pre").first()).toHaveText(printed);
  await page.reload();
  await expect(segment(page, "복사할 내용").getByRole("radio", { name: "가져오기 포함", exact: true })).toBeChecked();
  await segment(page, "복사할 내용").getByRole("radio", { name: "JSX", exact: true }).click();
  await expect(page.getByTestId("code-imports")).toHaveCount(0);
  await page.getByRole("button", { name: "복사", exact: true }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(printed);
});

test("[app.playground.preview-environment] the preview takes its own theme, direction and width while the page keeps its own", async ({ page }) => {
  await openPlayground(page, "button", "Button");
  const stage = page.getByTestId("preview-stage");
  const background = (target: ReturnType<Page["locator"]>) => target.evaluate((element) => getComputedStyle(element).backgroundColor);
  const header = page.getByRole("banner");
  const [pageBefore, headerBefore, stageBefore] = [await background(page.locator("body")), await background(header), await background(stage)];
  await expect(stage).not.toHaveAttribute("dir", "rtl");
  await segment(page, "미리보기 테마").getByRole("radio", { name: "다크", exact: true }).click();
  await expect.poll(() => background(stage)).not.toBe(stageBefore);
  expect(await background(page.locator("body"))).toBe(pageBefore);
  expect(await background(header)).toBe(headerBefore);
  await segment(page, "미리보기 방향").getByRole("radio", { name: "RTL", exact: true }).click();
  await expect(stage).toHaveAttribute("dir", "rtl");
  expect(await page.evaluate(() => document.documentElement.dir)).not.toBe("rtl");
  await expect(page.getByTestId("code-block")).not.toHaveAttribute("dir", "rtl");
  await segment(page, "미리보기 폭").getByRole("radio", { name: "390", exact: true }).click();
  await expect.poll(async () => (await stage.boundingBox())?.width).toBe(390);
  await expect.poll(() => new URL(page.url()).search).toBe("?theme=dark&w=390&dir=rtl");
  await page.goto(page.url());
  await expect(stage).toHaveAttribute("dir", "rtl");
  await expect(segment(page, "미리보기 테마").getByRole("radio", { name: "다크", exact: true })).toBeChecked();
  await segment(page, "미리보기 폭").getByRole("radio", { name: "가득", exact: true }).click();
  await expect.poll(async () => (await stage.boundingBox())?.width).toBeGreaterThan(390);
});

test("[app.playground.compare] pin keeps the configuration beside the live preview, names the differing props, swaps, and unpin returns to one", async ({ page }) => {
  await openPlayground(page, "button", "Button");
  await expect(page.getByTestId("preview-stage")).toHaveCount(1);
  await expect(page.getByTestId("compare")).toHaveCount(0);
  await page.getByRole("button", { name: "고정", exact: true }).click();
  await chooseProp(page, "variant", "soft");
  await expect(page.getByTestId("compare")).toBeVisible();
  await expect(page.getByTestId("preview-stage-pinned")).toHaveCount(1);
  await expect(page.getByTestId("preview-stage")).toHaveCount(1);
  await expect(page.getByTestId("compare-caption-live")).toContainText(/variant: solid → soft/);
  await expect(page.getByTestId("compare-caption-pinned")).toContainText("variant: solid");
  const [left, right] = [await page.getByTestId("preview-stage-pinned").boundingBox(), await page.getByTestId("preview-stage").boundingBox()];
  expect(left!.x).toBeLessThan(right!.x);
  await page.getByRole("button", { name: "맞바꾸기", exact: true }).click();
  await expect(select(page, "variant")).toHaveValue("solid");
  await expect(page.getByTestId("compare-caption-pinned")).toContainText("variant: soft");
  await page.getByRole("button", { name: "고정 해제", exact: true }).click();
  await expect(page.getByTestId("compare")).toHaveCount(0);
  await expect(page.getByTestId("preview-stage-pinned")).toHaveCount(0);
  await expect(page.getByTestId("preview-stage")).toHaveCount(1);
});

test("[app.playground.share-state] a saved background is not written to the address until it is chosen, and changing a control does not scroll the page to the top", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem("paper-ui-preview-surface", "sunken"));
  await openPlayground(page, "button", "Button");
  expect(new URL(page.url()).search).toBe("");
  await page.evaluate(() => window.scrollTo(0, 300));
  await chooseProp(page, "variant", "soft");
  await expect.poll(() => new URL(page.url()).search).toBe("?c=variant:soft");
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.getByLabel("raised 배경", { exact: true }).click();
  await expect.poll(() => new URL(page.url()).search).toBe("?c=variant:soft");
  await page.getByLabel("canvas 배경", { exact: true }).click();
  await expect.poll(() => new URL(page.url()).search).toContain("bg=canvas");
});

test("[app.playground.share-state] a component with no controls says so in a small empty state and offers no Reset", async ({ page }) => {
  await page.goto("/playground/visually-hidden");
  await expect(page.getByText("토글할 prop이 없습니다.")).toBeVisible();
  await expect(page.getByRole("button", { name: "초기화", exact: true })).toHaveCount(0);
});

test("[app.playground.preview-environment] the swatch row sits above the first item of a tall preview stage", async ({ page }) => {
  await openPlayground(page, "droppable", "Droppable");
  const swatches = await page.getByLabel("raised 배경", { exact: true }).boundingBox();
  const item = await page.getByTestId("preview-stage").locator("> *").first().boundingBox();
  expect(swatches).not.toBeNull();
  expect(item).not.toBeNull();
  expect(swatches!.y + swatches!.height).toBeLessThanOrEqual(item!.y);
});

for (const width of [1440, 390]) {
  test(`[app.playground.code-panel] the code starts below the Copy and Edit buttons at ${width}px, even for a long first line`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await openPlayground(page, "form-field", "FormField");
    const block = page.getByTestId("code-block");
    const actions = await block.getByRole("button", { name: "복사", exact: true }).locator("xpath=..").boundingBox();
    const code = await block.locator("pre code").boundingBox();
    expect(actions && code && code.y >= actions.y + actions.height).toBe(true);
  });
}

test("the preview keeps at least half of a 900 px window by folding the Props panel under it", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 900 });
  await openPlayground(page, "button", "Button");
  const stage = await page.getByTestId("preview-stage").boundingBox();
  expect(stage!.width).toBeGreaterThan(450);
});
