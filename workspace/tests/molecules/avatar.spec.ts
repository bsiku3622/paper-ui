import { expect, test, type Page } from "@playwright/test";

import { ACCENTS } from "../../packages/paper-ui/src/tokens/colors";
import { CONTROL_SIZES } from "../../packages/paper-ui/src/tokens/control-sizes";
import { colors, contrast, over } from "../support/contrast";
import { openHarness } from "../support/harness";

const open = (page: Page) => openHarness(page, "molecules", { part: "avatar" });

test("[molecules.avatar.sizes] the box is the square of an IconButton of the same size", async ({ page }) => {
  await open(page);
  for (const size of CONTROL_SIZES) {
    const avatar = (await page.getByTestId(`avatar-${size}`).boundingBox())!;
    const button = (await page.getByTestId(`icon-${size}`).boundingBox())!;
    expect(avatar.height, size).toBeCloseTo(button.height, 1);
    expect(avatar.width, size).toBeCloseTo(button.height, 1);
  }
});

test("[molecules.avatar.initials] draws AL for Ada Lovelace, the first syllable of a Korean name and one letter for one word", async ({ page }) => {
  await open(page);
  await expect(page.getByTestId("avatar-md")).toHaveText("AL");
  await expect(page.getByTestId("avatar-korean")).toHaveText("백");
  await expect(page.getByTestId("avatar-single")).toHaveText("C");
});

test("[molecules.avatar.name] is an image named by the name, and nothing to assistive technology when decorative", async ({ page }) => {
  await open(page);
  await expect(page.getByRole("img", { name: "Cher" })).toHaveCount(1);
  await expect(page.getByTestId("avatar-decorative")).toHaveAttribute("aria-hidden", "true");
  expect(await page.getByTestId("avatar-decorative").getAttribute("role")).toBeNull();
});

test("[molecules.avatar.image] shows a picture that loads and falls back to the initials for one that fails", async ({ page }) => {
  await open(page);
  const picture = page.getByTestId("avatar-image").locator("img");
  await expect(picture).toHaveCount(1);
  await expect(picture).toHaveAttribute("alt", "");
  await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  const box = (await page.getByTestId("avatar-image").boundingBox())!;
  const inner = (await picture.boundingBox())!;
  expect(inner.width).toBeCloseTo(box.width, 0);
  expect(inner.height).toBeCloseTo(box.height, 0);
  await expect(page.getByTestId("avatar-broken")).toHaveText("B");
  await expect(page.getByTestId("avatar-broken").locator("img")).toHaveCount(0);
});

test("[molecules.avatar.group] shows four of six and a chip named 2 more, in a group named by its label", async ({ page }) => {
  await open(page);
  const group = page.getByRole("group", { name: "Reviewers" });
  await expect(group.getByRole("img")).toHaveCount(5);
  const chip = group.getByRole("img", { name: "2 more" });
  await expect(chip).toHaveText("+2");
  const boxes = await group.getByRole("img").evaluateAll((items) => items.map((item) => item.getBoundingClientRect()));
  for (let index = 1; index < boxes.length; index += 1) expect(boxes[index]!.left).toBeGreaterThan(boxes[index - 1]!.right);
});

for (const scheme of ["light", "dark"] as const) {
  test(`[molecules.avatar.paint] in ${scheme}, the initials stand 4.5:1 off the face, neutral, every accent and the overflow chip`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page);
    const ground = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const targets = ["avatar-md", ...ACCENTS.map((accent) => `avatar-accent-${accent}`)];
    for (const id of targets) {
      const avatar = page.getByTestId(id);
      const { background, color } = await colors(avatar);
      expect(contrast(color, over(background, ground)), `${scheme} ${id}`).toBeGreaterThanOrEqual(4.5);
    }
    const { background, color } = await colors(page.getByRole("group", { name: "Reviewers" }).getByRole("img", { name: "2 more" }));
    expect(contrast(color, over(background, ground)), `${scheme} overflow chip`).toBeGreaterThanOrEqual(4.5);
  });
}

test("[molecules.avatar.paint] has no shadow", async ({ page }) => {
  await open(page);
  expect(await page.getByTestId("avatar-md").evaluate((element) => getComputedStyle(element).boxShadow)).toBe("none");
});
