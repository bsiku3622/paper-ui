import { expect, test } from "@playwright/test";

import { demos } from "../support/harness";

test.use({ baseURL: demos() });

test("doodle: a block moves by the arrow keys, further with Shift, and Escape leaves it", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/demos/doodle/");
  const block = page.getByRole("group", { name: /블록: 방향키로/ }).first();
  await expect(block).toBeVisible();
  const left = async () => block.evaluate((element) => parseFloat((element as HTMLElement).style.left));
  const top = async () => block.evaluate((element) => parseFloat((element as HTMLElement).style.top));

  await block.focus();
  await expect(block).toBeFocused();
  await expect(block).toHaveAttribute("data-selected", "true");
  const x = await left();
  const y = await top();

  await page.keyboard.press("ArrowRight");
  expect(await left()).toBe(x + 8);
  await expect(block.getByRole("status")).toHaveText(`위치 ${x + 8}, ${y}`);

  await page.keyboard.press("Shift+ArrowDown");
  expect(await top()).toBe(y + 40);
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowUp");
  expect(await left()).toBe(x);
  expect(await top()).toBe(y + 32);

  await page.keyboard.press("Escape");
  await expect(block).not.toBeFocused();
  await expect(block.getByRole("status")).toHaveText("");
});

test("doodle: arrow keys typed inside a text block edit the text and leave the block where it is", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/demos/doodle/");
  const text = page.getByRole("textbox", { name: "텍스트 상자" }).first();
  const block = page.getByRole("group", { name: /^텍스트 블록/ }).first();
  const before = await block.evaluate((element) => (element as HTMLElement).style.left);
  await text.focus();
  await page.keyboard.press("ArrowRight");
  expect(await block.evaluate((element) => (element as HTMLElement).style.left)).toBe(before);
});
