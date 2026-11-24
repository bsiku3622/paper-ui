import { expect, test, type Page } from "@playwright/test";

import { openHarness } from "../support/harness";

const open = (page: Page) => openHarness(page, "molecules", { part: "confirm-dialog" });

const launch = async (page: Page, id: string) => {
  await page.getByTestId(id).click();
  await expect(page.getByRole("dialog").or(page.getByRole("alertdialog"))).toBeVisible();
};

test("[molecules.confirm-dialog.focus] a danger dialog is an alertdialog that starts on cancel", async ({ page }) => {
  await open(page);
  await launch(page, "open-danger");
  const dialog = page.getByRole("alertdialog", { name: "Delete the entry?" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();
  await expect(dialog).toContainText("This cannot be undone.");
});

test("[molecules.confirm-dialog.focus] a default dialog is a dialog that starts on confirm", async ({ page }) => {
  await open(page);
  await launch(page, "open-default");
  await expect(page.getByRole("dialog", { name: "Save the entry?" }).getByRole("button", { name: "Confirm" })).toBeFocused();
});

test("[molecules.confirm-dialog.focus] focus returns to the trigger when cancel closes it", async ({ page }) => {
  await open(page);
  await launch(page, "open-default");
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByTestId("open-default")).toBeFocused();
});

test("[molecules.confirm-dialog.pending] while it waits, Escape and an outside press do not close it, and cancel is disabled", async ({ page }) => {
  await open(page);
  await launch(page, "open-hanging");
  const dialog = page.getByRole("dialog", { name: "Wait for the entry?" });
  await dialog.getByRole("button", { name: "Confirm" }).click();
  await expect(dialog.getByRole("button", { name: "Confirm" })).toHaveAttribute("aria-busy", "true");
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await page.mouse.click(4, 4);
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Confirm" })).toHaveAttribute("aria-busy", "true");
});

test("[molecules.confirm-dialog.pending] a resolved confirm closes the dialog and returns focus to the trigger", async ({ page }) => {
  await open(page);
  await launch(page, "open-default");
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByTestId("open-default")).toBeFocused();
});

test("[molecules.confirm-dialog.failure] a rejected confirm keeps the dialog open and shows the error text as an alert", async ({ page }) => {
  await open(page);
  await launch(page, "open-failing");
  const dialog = page.getByRole("dialog", { name: "Send the entry?" });
  await dialog.getByRole("button", { name: "Confirm" }).click();
  const alert = dialog.getByRole("alert");
  await expect(alert).toContainText("Something went wrong. Try again.");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Confirm" })).not.toHaveAttribute("aria-busy", "true");
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeEnabled();
  await dialog.getByRole("button", { name: "Confirm" }).click();
  await expect(alert).toHaveCount(0);
  await expect(dialog.getByRole("alert")).toContainText("Something went wrong. Try again.");
});

test("[molecules.confirm-dialog.failure] the dialog fits a 360 px window with no sideways scroll, the error line included", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await open(page);
  await launch(page, "open-failing");
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(scroll).toBeLessThanOrEqual(client);
  const box = (await page.getByRole("dialog").boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(360);
});

test("[molecules.confirm-dialog.tone] only the confirm button is filled, in the error colour when danger", async ({ page }) => {
  await open(page);
  const fill = (name: string) => page.getByRole("button", { name, exact: true }).evaluate((element) => getComputedStyle(element).backgroundColor);
  await launch(page, "open-default");
  const primary = await fill("Confirm");
  const cancel = await fill("Cancel");
  expect(cancel).toBe("rgba(0, 0, 0, 0)");
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await launch(page, "open-danger");
  const danger = await fill("Delete");
  expect(danger).not.toBe(primary);
  expect(danger).not.toBe("rgba(0, 0, 0, 0)");
  expect(await fill("Cancel")).toBe("rgba(0, 0, 0, 0)");
});

test("[molecules.confirm-dialog.labels] the buttons speak Korean under the ko locale", async ({ page }) => {
  await openHarness(page, "molecules", { part: "confirm-dialog", locale: "ko" });
  await launch(page, "open-default");
  const dialog = page.getByRole("dialog", { name: "Save the entry?" });
  await expect(dialog.getByRole("button", { name: "확인" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "취소" })).toBeVisible();
});
