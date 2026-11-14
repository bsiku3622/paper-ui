import { expect, test, type Page } from "@playwright/test";

import { openHarness } from "../support/harness";
import { tab } from "../support/keyboard";

test.beforeEach(async ({ page }) => {
  await openHarness(page, "file");
});

const GCODE = { name: "benchy.gcode", mimeType: "text/plain", buffer: Buffer.from("G28") };
const SECOND = { name: "cube.gcode", mimeType: "text/plain", buffer: Buffer.from("G1") };

const chooseWith = async (page: Page, press: () => Promise<void>, files: (typeof GCODE)[]) => {
  const chooser = page.waitForEvent("filechooser");
  await press();
  (await chooser).setFiles(files);
};

test("[primitives.filetrigger.open] [primitives.filetrigger.files] a press opens the chooser and the chosen files reach onFiles as an array", async ({ page }) => {
  const chooser = page.waitForEvent("filechooser");
  await page.getByTestId("upload").click();
  const open = await chooser;
  expect(open.isMultiple()).toBe(false);
  await open.setFiles([GCODE]);
  await expect(page.getByTestId("picked")).toHaveText("benchy.gcode");
  await expect(page.getByTestId("times")).toHaveText("1");
});

test("[primitives.filetrigger.files] the same file chosen twice in a row reaches onFiles both times", async ({ page }) => {
  for (const count of ["1", "2"]) {
    await chooseWith(page, () => page.getByTestId("upload").click(), [GCODE]);
    await expect(page.getByTestId("times")).toHaveText(count);
  }
});

test("[primitives.filetrigger.input-props] gives the input its accept, multiple and capture", async ({ page }) => {
  expect(await page.getByTestId("upload").evaluate((button) => (button.nextElementSibling as HTMLInputElement).accept)).toBe(".gcode,.g,.gco");
  const chooser = page.waitForEvent("filechooser");
  await page.getByTestId("upload-icon").click();
  const open = await chooser;
  expect(open.isMultiple()).toBe(true);
  await open.setFiles([GCODE, SECOND]);
  await expect(page.getByTestId("picked")).toHaveText("benchy.gcode,cube.gcode");
  expect(await page.getByTestId("upload-camera").evaluate((button) => (button.nextElementSibling as HTMLInputElement).getAttribute("capture"))).toBe("environment");
});

test("[primitives.filetrigger.open] the keyboard opens it: Enter and Space on the focused button", async ({ page }) => {
  for (const key of ["Enter", "Space"]) {
    await page.getByTestId("upload").focus();
    await chooseWith(page, () => page.keyboard.press(key), [GCODE]);
    await expect(page.getByTestId("picked")).toHaveText("benchy.gcode");
  }
  await expect(page.getByTestId("times")).toHaveText("2");
});

test("[primitives.filetrigger.target] the hidden input is never a Tab stop: Tab walks past every trigger without landing on an input", async ({ page }) => {
  await page.getByTestId("upload").focus();
  const stops: string[] = [];
  for (let step = 0; step < 8; step += 1) {
    await tab(page);
    stops.push(await page.evaluate(() => document.activeElement?.tagName ?? ""));
  }
  expect(stops).not.toContain("INPUT");
  expect(await page.locator("input[type=file]").evaluateAll((inputs) => inputs.every((input) => (input as HTMLInputElement).hidden))).toBe(true);
});

test("[primitives.filetrigger.disabled] a disabled one opens nothing, and goes back to opening when it is enabled", async ({ page }) => {
  let opened = false;
  page.on("filechooser", () => { opened = true; });
  await page.getByTestId("upload-disabled").click({ force: true });
  await page.getByTestId("toggle-idle").click();
  await page.getByTestId("upload").click({ force: true });
  await page.waitForTimeout(300);
  expect(opened).toBe(false);
  await expect(page.getByTestId("upload")).toBeDisabled();
  await page.getByTestId("toggle-idle").click();
  await chooseWith(page, () => page.getByTestId("upload").click(), [GCODE]);
  await expect(page.getByTestId("picked")).toHaveText("benchy.gcode");
});

test("[primitives.filetrigger.bubbling] a press inside a card is one click for the card", async ({ page }) => {
  await chooseWith(page, () => page.getByTestId("upload-card").click(), [GCODE]);
  await expect(page.getByTestId("picked")).toHaveText("benchy.gcode");
  await expect(page.getByTestId("card-clicks")).toHaveText("1");
});

test("[primitives.filetrigger.press] stands in a Droppable beside the chooser: the zone's own button opens it", async ({ page }) => {
  await chooseWith(page, () => page.getByTestId("upload-zone").click(), [GCODE, SECOND]);
  await expect(page.getByTestId("picked")).toHaveText("benchy.gcode,cube.gcode");
});
