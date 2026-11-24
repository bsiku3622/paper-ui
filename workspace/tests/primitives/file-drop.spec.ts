import { expect, test, type Page } from "@playwright/test";

import { openHarness } from "../support/harness";

test.beforeEach(async ({ page }) => {
  await openHarness(page, "filedrop");
});

type Carried = { name: string; type: string; text?: string };
const PNG: Carried = { name: "logo.png", type: "image/png" };
const JPG: Carried = { name: "photo.jpg", type: "image/jpeg" };
const GIF: Carried = { name: "loop.gif", type: "image/gif" };
const JSON_FILE: Carried = { name: "project.json", type: "application/json", text: "{}" };
const GCODE: Carried = { name: "benchy.gcode", type: "" };

// A drag is told to a zone as the browser tells it: dragenter, dragover, then drop. The data transfer is built in the page and holds real File objects.
// A transfer built in a page has no file entry and no effectAllowed (an operating system's drag has both), so the page gets the two a real drag carries.
const transfer = (page: Page, files: Carried[], text?: string) => page.evaluateHandle(({ files, text }) => {
  const original = DataTransferItem.prototype.webkitGetAsEntry;
  DataTransferItem.prototype.webkitGetAsEntry = function entry(this: DataTransferItem) {
    return original?.call(this) ?? (this.kind === "file" ? ({ isFile: true, isDirectory: false, name: this.getAsFile()!.name } as FileSystemEntry) : null);
  };
  const data = new DataTransfer();
  for (const file of files) data.items.add(new File([file.text ?? "x"], file.name, { type: file.type }));
  if (text !== undefined) data.setData("text/plain", text);
  data.effectAllowed = "copyMove";
  if (data.effectAllowed !== "copyMove") Object.defineProperty(data, "effectAllowed", { value: "copyMove" });
  return data;
}, { files, text });

const hover = async (page: Page, id: string, files: Carried[], text?: string) => {
  const data = await transfer(page, files, text);
  const zone = page.getByTestId(id);
  await zone.dispatchEvent("dragenter", { dataTransfer: data });
  await zone.dispatchEvent("dragover", { dataTransfer: data });
  return data;
};
const drop = async (page: Page, id: string, files: Carried[], text?: string) => {
  const data = await hover(page, id, files, text);
  await page.getByTestId(id).dispatchEvent("drop", { dataTransfer: data });
};
const taken = (page: Page, id: string) => page.getByTestId(id).getAttribute("data-taken");
const times = (page: Page, id: string) => page.getByTestId(id).getAttribute("data-times");

test("[primitives.filedrop.files] a real File dropped on the zone reaches onFiles as an array, once, and the file is readable", async ({ page }) => {
  await drop(page, "extension", [JSON_FILE]);
  await expect.poll(() => taken(page, "extension")).toBe("project.json");
  expect(await times(page, "extension")).toBe("1");
  await expect(page.getByTestId("extension")).toHaveAttribute("data-real", "true:2");
});

test("[primitives.filedrop.multiple] a zone without multiple takes the first accepted file, and one with it takes them all in order", async ({ page }) => {
  await drop(page, "one", [GIF, PNG, JPG]);
  await expect.poll(() => taken(page, "one")).toBe("logo.png");
  await drop(page, "images", [JSON_FILE, PNG, JPG, GIF]);
  await expect.poll(() => taken(page, "images")).toBe("logo.png,photo.jpg,loop.gif");
});

test("[primitives.filedrop.accept] [primitives.filedrop.files] extensions are matched by name when the browser knows no type, and a drop with nothing accepted calls nothing", async ({ page }) => {
  await drop(page, "extension", [PNG]);
  await drop(page, "extension", [], "just text");
  await drop(page, "extension", [GCODE, PNG]);
  await expect.poll(() => taken(page, "extension")).toBe("benchy.gcode");
  expect(await times(page, "extension")).toBe("1");
});

test("[primitives.filedrop.reject] a zone with onReject is told the files that did not match, beside the ones it took", async ({ page }) => {
  await drop(page, "reports", [PNG, JSON_FILE, GCODE]);
  await expect.poll(() => taken(page, "reports")).toBe("logo.png");
  await expect.poll(() => page.getByTestId("reports").getAttribute("data-rejected")).toBe("project.json,benchy.gcode");
});

test("[primitives.filedrop.reject] [primitives.filedrop.drag] a zone with onReject lights for files its accept does not match, so that the drop can tell them", async ({ page }) => {
  await hover(page, "reports", [JSON_FILE]);
  await expect(page.getByTestId("reports")).toHaveAttribute("data-drop-target", "true");
  await hover(page, "images", [JSON_FILE]);
  await expect(page.getByTestId("images")).not.toHaveAttribute("data-drop-target", /.*/);
});

test("[primitives.filedrop.drag] a drag of files lights the zone, and leaving puts it out", async ({ page }) => {
  const data = await hover(page, "images", [PNG]);
  const zone = page.getByTestId("images");
  await expect(zone).toHaveAttribute("data-drop-target", "true");
  await expect(zone).toContainText("images: over");
  await zone.dispatchEvent("dragleave", { dataTransfer: data });
  await expect(zone).not.toHaveAttribute("data-drop-target", /.*/);
  await expect(zone).toContainText("images: idle");
});

test("[primitives.filedrop.drag] a drag of text does not light a zone whose accept is made of MIME types, and a refused drag leaves the drop effect at none", async ({ page }) => {
  const data = await hover(page, "images", [], "hello");
  await expect(page.getByTestId("images")).not.toHaveAttribute("data-drop-target", /.*/);
  expect(await data.evaluate((transferred) => transferred.dropEffect)).toBe("none");
  const files = await hover(page, "one", [JSON_FILE]);
  await expect(page.getByTestId("one")).not.toHaveAttribute("data-drop-target", /.*/);
  expect(await files.evaluate((transferred) => transferred.dropEffect)).toBe("none");
});

test("[primitives.filedrop.drag] a drag of text lights no zone, with an extension in its accept or with none, and dropping it gives nothing", async ({ page }) => {
  for (const id of ["extension", "any"]) {
    const data = await hover(page, id, [], "hello");
    await expect(page.getByTestId(id), id).not.toHaveAttribute("data-drop-target", /.*/);
    expect(await data.evaluate((transferred) => transferred.dropEffect), id).toBe("none");
  }
  await drop(page, "any", [], "hello");
  await drop(page, "any", [PNG]);
  await expect.poll(() => taken(page, "any")).toBe("logo.png");
  expect(await times(page, "any")).toBe("1");
  await hover(page, "extension", [GCODE]);
  await expect(page.getByTestId("extension")).toHaveAttribute("data-drop-target", "true");
});

test("[primitives.filedrop.disabled] a disabled zone takes no drag and no drop", async ({ page }) => {
  await drop(page, "off", [PNG]);
  // The harness cannot enable "off", so a drop on a sibling zone proves the pipeline had run.
  await drop(page, "images", [PNG]);
  await expect.poll(() => taken(page, "images")).toBe("logo.png");
  await expect(page.getByTestId("off")).not.toHaveAttribute("data-drop-target", /.*/);
  await expect(page.getByTestId("off")).toHaveAttribute("data-disabled", "true");
  expect(await times(page, "off")).toBe("0");
});

test("[primitives.filedrop.nesting] the inner zone takes a drop and the outer one does not hear it, whatever the inner one refuses", async ({ page }) => {
  await drop(page, "inner", [JSON_FILE]);
  await drop(page, "inner", [PNG]);
  await expect.poll(() => taken(page, "inner")).toBe("logo.png");
  expect(await times(page, "inner")).toBe("1");
  expect(await times(page, "outer")).toBe("0");
  await drop(page, "outer", [JSON_FILE]);
  await expect.poll(() => taken(page, "outer")).toBe("project.json");
});

test("[primitives.filedrop.nesting] a drag of files lights the outer zone, then the inner one alone while it is over it, then the outer one again", async ({ page }) => {
  const outer = page.getByTestId("outer");
  const inner = page.getByTestId("inner");
  const data = await hover(page, "outer", [PNG]);
  await expect(outer).toHaveAttribute("data-drop-target", "true");
  await inner.dispatchEvent("dragenter", { dataTransfer: data });
  await outer.dispatchEvent("dragleave", { dataTransfer: data });
  await inner.dispatchEvent("dragover", { dataTransfer: data });
  await expect(inner).toHaveAttribute("data-drop-target", "true");
  await expect(outer).not.toHaveAttribute("data-drop-target", /.*/);
  await outer.dispatchEvent("dragenter", { dataTransfer: data });
  await inner.dispatchEvent("dragleave", { dataTransfer: data });
  await outer.dispatchEvent("dragover", { dataTransfer: data });
  await expect(outer).toHaveAttribute("data-drop-target", "true");
  await expect(inner).not.toHaveAttribute("data-drop-target", /.*/);
});

test("[primitives.droppable.nesting] the outer target is lit while the pointer is on it, not while it is on the inner target, and again on leaving the inner one", async ({ page }) => {
  const shell = page.getByTestId("shell");
  const core = page.getByTestId("core");
  const send = page.getByTestId("send");
  await send.scrollIntoViewIfNeeded();
  const from = (await send.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  const outerBox = (await shell.boundingBox())!;
  const innerBox = (await core.boundingBox())!;
  await page.mouse.move(outerBox.x + 4, outerBox.y + 4, { steps: 8 });
  await page.mouse.move(outerBox.x + 6, outerBox.y + 6, { steps: 2 });
  await expect(shell).toHaveAttribute("data-drop-target", "true");
  await page.mouse.move(innerBox.x + innerBox.width / 2, innerBox.y + innerBox.height / 2, { steps: 8 });
  await expect(core).toHaveAttribute("data-drop-target", "true");
  await expect(shell).not.toHaveAttribute("data-drop-target", /.*/);
  await page.mouse.move(outerBox.x + 4, outerBox.y + 4, { steps: 8 });
  await page.mouse.move(outerBox.x + 6, outerBox.y + 6, { steps: 2 });
  await expect(shell).toHaveAttribute("data-drop-target", "true");
  await expect(core).not.toHaveAttribute("data-drop-target", /.*/);
  await page.mouse.up();
});
