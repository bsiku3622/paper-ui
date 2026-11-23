import { expect, test } from "@playwright/test";

import { openPlayground } from "../support/harness";

test("a segment that no longer fits its column becomes a Select, and returns when the column widens", async ({ page }) => {
  await openPlayground(page, "text", "Text");
  const segment = page.getByRole("radiogroup", { name: "family", exact: true });
  const select = page.getByRole("combobox", { name: "family", exact: true });
  await expect(segment).toBeVisible();
  const column = await segment.evaluateHandle((element) => element.parentElement!);
  await column.evaluate((element) => { element.style.width = "80px"; });
  await expect(select).toBeVisible();
  await expect(segment).toHaveCount(0);
  await column.evaluate((element) => { element.style.width = ""; });
  await expect(segment).toBeVisible();
  await expect(select).toHaveCount(0);
});

test("spreading every state names each cell once and locks the state segment", async ({ page }) => {
  await page.goto("/playground");
  const board = page.getByTestId("board-switch");
  const states = board.getByRole("radiogroup", { name: "Switch 상태", exact: true });
  await expect(states.getByRole("radio").first()).toBeEnabled();
  await board.getByRole("switch", { name: "모든 상태 펼치기" }).check();
  await expect(states.getByRole("radio").first()).toBeDisabled();
  const names = await board.locator("[data-cell]").evaluateAll((cells) => cells.map((cell) => cell.querySelector("[aria-label]")?.getAttribute("aria-label") ?? ""));
  expect(names.length).toBeGreaterThan(0);
  expect(names.every((name) => name !== "")).toBe(true);
  expect(new Set(names).size).toBe(names.length);
});
