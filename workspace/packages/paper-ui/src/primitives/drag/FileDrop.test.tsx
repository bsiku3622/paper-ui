import { createRef } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Surface } from "../paint/Surface";
import { Droppable } from "./Droppable";
import { FileDrop } from "./FileDrop";

afterEach(cleanup);

const file = (name: string, type: string) => new File(["x"], name, { type });
const JSON_FILE = file("project.json", "application/json");
const PNG = file("logo.png", "image/png");
const JPG = file("photo.JPG", "image/jpeg");
const GCODE = file("benchy.gcode", "");

type Carried = { files?: File[]; directories?: string[]; strings?: Record<string, string>; listed?: boolean };

// jsdom has no DataTransfer: this is the part of one that React Aria reads, with `listed: false` for WebKit, whose drag lists "Files" and no items.
const transfer = ({ files = [], directories = [], strings = {}, listed = true }: Carried) => {
  const entries = [
    ...files.map((carried) => ({ kind: "file", type: carried.type, getAsFile: () => carried, webkitGetAsEntry: () => ({ isFile: true, isDirectory: false, name: carried.name }) })),
    ...directories.map((name) => ({ kind: "file", type: "", getAsFile: () => null, webkitGetAsEntry: () => ({ isFile: false, isDirectory: true, name, createReader: () => ({ readEntries: () => undefined }) }) })),
    ...Object.entries(strings).map(([type, data]) => ({ kind: "string", type, getAsFile: () => null, data })),
  ];
  const hasFiles = files.length + directories.length > 0;
  return {
    items: hasFiles && !listed ? [] : entries,
    types: [...(hasFiles ? ["Files"] : []), ...Object.keys(strings)],
    effectAllowed: "copyMove",
    dropEffect: "none",
    getData: (type: string) => strings[type] ?? "",
  };
};

const enter = (element: Element, carried: Carried) => {
  const dataTransfer = transfer(carried);
  fireEvent.dragEnter(element, { dataTransfer });
  fireEvent.dragOver(element, { dataTransfer });
  return dataTransfer;
};
const drop = (element: Element, carried: Carried) => {
  const dataTransfer = enter(element, carried);
  fireEvent.drop(element, { dataTransfer });
};
const lit = (element: Element) => element.getAttribute("data-drop-target") === "true";
const names = (files: File[] | undefined) => files?.map((carried) => carried.name);

describe("FileDrop", () => {
  it("[primitives.filedrop.files] passes the dropped files to onFiles as a real array of File, once", async () => {
    const onFiles = vi.fn();
    render(<FileDrop data-testid="zone" onFiles={onFiles} multiple>zone</FileDrop>);
    drop(screen.getByTestId("zone"), { files: [PNG, JSON_FILE] });
    await waitFor(() => expect(onFiles).toHaveBeenCalledTimes(1));
    const files = onFiles.mock.calls[0]![0] as File[];
    expect(Array.isArray(files)).toBe(true);
    expect(files).toEqual([PNG, JSON_FILE]);
    expect(files.every((carried) => carried instanceof File)).toBe(true);
  });

  it("[primitives.filedrop.files] is not called for a drop with no file in it, or one that is only a folder", async () => {
    const onFiles = vi.fn();
    render(<FileDrop data-testid="zone" onFiles={onFiles} multiple>zone</FileDrop>);
    drop(screen.getByTestId("zone"), { strings: { "text/plain": "hello" } });
    drop(screen.getByTestId("zone"), { directories: ["photos"] });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(onFiles).not.toHaveBeenCalled();
  });

  it("[primitives.filedrop.files] takes the files out of a drop that also carries text or a folder", async () => {
    const onFiles = vi.fn();
    render(<FileDrop data-testid="zone" onFiles={onFiles} multiple>zone</FileDrop>);
    drop(screen.getByTestId("zone"), { files: [PNG], directories: ["photos"], strings: { "text/plain": "hello" } });
    await waitFor(() => expect(names(onFiles.mock.calls[0]?.[0])).toEqual(["logo.png"]));
  });

  it("[primitives.filedrop.multiple] passes only the first accepted file without multiple, and every accepted file in drop order with it", async () => {
    const one = vi.fn();
    const many = vi.fn();
    render(<>
      <FileDrop data-testid="one" accept="image/*" onFiles={one}>one</FileDrop>
      <FileDrop data-testid="many" accept="image/*" multiple onFiles={many}>many</FileDrop>
    </>);
    drop(screen.getByTestId("one"), { files: [JSON_FILE, PNG, JPG] });
    drop(screen.getByTestId("many"), { files: [JSON_FILE, PNG, JPG] });
    await waitFor(() => expect(one).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(many).toHaveBeenCalledTimes(1));
    expect(names(one.mock.calls[0]![0])).toEqual(["logo.png"]);
    expect(names(many.mock.calls[0]![0])).toEqual(["logo.png", "photo.JPG"]);
  });

  it("[primitives.filedrop.accept] reads accept like the attribute: extensions, MIME types and wildcards, comma separated, any case", async () => {
    const onFiles = vi.fn();
    render(<FileDrop data-testid="zone" accept=" .JSON , image/png,, audio/* " multiple onFiles={onFiles}>zone</FileDrop>);
    drop(screen.getByTestId("zone"), { files: [JSON_FILE, PNG, JPG, GCODE, file("song.mp3", "audio/mpeg"), file("notes.json.txt", "text/plain")] });
    await waitFor(() => expect(onFiles).toHaveBeenCalledTimes(1));
    expect(names(onFiles.mock.calls[0]![0])).toEqual(["project.json", "logo.png", "song.mp3"]);
  });

  it("[primitives.filedrop.accept] matches an extension on the name even when the browser knows no type, and accepts everything without accept", async () => {
    const gcode = vi.fn();
    const any = vi.fn();
    render(<>
      <FileDrop data-testid="gcode" accept=".gcode,.g" onFiles={gcode}>gcode</FileDrop>
      <FileDrop data-testid="any" multiple onFiles={any}>any</FileDrop>
    </>);
    drop(screen.getByTestId("gcode"), { files: [GCODE] });
    drop(screen.getByTestId("any"), { files: [GCODE, PNG] });
    await waitFor(() => expect(names(gcode.mock.calls[0]?.[0])).toEqual(["benchy.gcode"]));
    await waitFor(() => expect(names(any.mock.calls[0]?.[0])).toEqual(["benchy.gcode", "logo.png"]));
  });

  it("[primitives.filedrop.reject] tells onReject the dropped files that do not match accept, beside the ones onFiles took", async () => {
    const onFiles = vi.fn();
    const onReject = vi.fn();
    render(<FileDrop data-testid="zone" accept="image/*" onFiles={onFiles} onReject={onReject}>zone</FileDrop>);
    drop(screen.getByTestId("zone"), { files: [JSON_FILE, PNG, GCODE] });
    await waitFor(() => expect(onReject).toHaveBeenCalledTimes(1));
    expect(names(onFiles.mock.calls[0]![0])).toEqual(["logo.png"]);
    expect(names(onReject.mock.calls[0]![0])).toEqual(["project.json", "benchy.gcode"]);
  });

  it("[primitives.filedrop.reject] does not call onReject when every file matches, and does not call onFiles when none does", async () => {
    const onFiles = vi.fn();
    const onReject = vi.fn();
    render(<FileDrop data-testid="zone" accept="image/*" multiple onFiles={onFiles} onReject={onReject}>zone</FileDrop>);
    drop(screen.getByTestId("zone"), { files: [PNG, JPG] });
    await waitFor(() => expect(onFiles).toHaveBeenCalledTimes(1));
    expect(onReject).not.toHaveBeenCalled();
    drop(screen.getByTestId("zone"), { files: [JSON_FILE] });
    await waitFor(() => expect(onReject).toHaveBeenCalledTimes(1));
    expect(onFiles).toHaveBeenCalledTimes(1);
  });

  it("[primitives.filedrop.reject] a file past the first in a zone without multiple is not rejected: it matched, it was not taken", async () => {
    const onFiles = vi.fn();
    const onReject = vi.fn();
    render(<FileDrop data-testid="zone" accept="image/*" onFiles={onFiles} onReject={onReject}>zone</FileDrop>);
    drop(screen.getByTestId("zone"), { files: [PNG, JPG] });
    await waitFor(() => expect(onFiles).toHaveBeenCalledTimes(1));
    expect(names(onFiles.mock.calls[0]![0])).toEqual(["logo.png"]);
    expect(onReject).not.toHaveBeenCalled();
  });

  it("[primitives.filedrop.drag] lights for a drag of files and not for a drag of text, and a refused drag leaves the drop effect at none", () => {
    render(<FileDrop data-testid="zone" accept="image/*">zone</FileDrop>);
    const zone = screen.getByTestId("zone");
    const text = enter(zone, { strings: { "text/plain": "hello" } });
    expect(lit(zone)).toBe(false);
    expect(text.dropEffect).toBe("none");
    fireEvent.dragLeave(zone, { dataTransfer: text });
    const images = enter(zone, { files: [PNG] });
    expect(lit(zone)).toBe(true);
    expect(images.dropEffect).toBe("copy");
  });

  it("[primitives.filedrop.drag] refuses before the drop a drag whose types cannot match an accept made of MIME types", () => {
    render(<FileDrop data-testid="zone" accept="image/png,audio/*">zone</FileDrop>);
    const zone = screen.getByTestId("zone");
    const json = enter(zone, { files: [JSON_FILE] });
    expect(lit(zone)).toBe(false);
    expect(json.dropEffect).toBe("none");
    fireEvent.dragLeave(zone, { dataTransfer: json });
    enter(zone, { files: [file("song.mp3", "audio/mpeg")] });
    expect(lit(zone)).toBe(true);
  });

  it("[primitives.filedrop.drag] a drag without a file lights no zone, whatever its accept, and the same zone lights for a file", () => {
    render(<><FileDrop data-testid="extension" accept=".json">extension</FileDrop><FileDrop data-testid="any">any</FileDrop></>);
    for (const id of ["extension", "any"]) {
      const zone = screen.getByTestId(id);
      const text = enter(zone, { strings: { "text/plain": "hello" } });
      expect(lit(zone), id).toBe(false);
      expect(text.dropEffect, id).toBe("none");
      fireEvent.dragLeave(zone, { dataTransfer: text });
      enter(zone, { files: [GCODE] });
      expect(lit(zone), id).toBe(true);
    }
  });

  it("[primitives.droppable.options] a Droppable's getDropOperation is told whether the drag carries files, and a later drag without one is told so too", () => {
    const seen: boolean[] = [];
    render(<Droppable data-testid="zone" getDropOperation={(types) => { seen.push(types.hasFiles); return "copy"; }}>zone</Droppable>);
    const zone = screen.getByTestId("zone");
    const files = enter(zone, { files: [PNG] });
    fireEvent.dragLeave(zone, { dataTransfer: files });
    enter(zone, { files: [PNG], listed: false });
    fireEvent.dragLeave(zone, { dataTransfer: transfer({ files: [PNG], listed: false }) });
    enter(zone, { strings: { "text/plain": "hello" } });
    expect(seen.length).toBeGreaterThanOrEqual(3);
    expect(seen.slice(0, -2).every(Boolean)).toBe(true);
    expect(seen.at(-1)).toBe(false);
  });

  it("[primitives.filedrop.drag] cannot refuse a file by extension: with one in accept the drag of a file is taken, and the drop filters", async () => {
    const onFiles = vi.fn();
    render(<FileDrop data-testid="zone" accept=".json,image/png" onFiles={onFiles}>zone</FileDrop>);
    const zone = screen.getByTestId("zone");
    const gcode = enter(zone, { files: [GCODE] });
    expect(lit(zone)).toBe(true);
    fireEvent.drop(zone, { dataTransfer: gcode });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(onFiles).not.toHaveBeenCalled();
  });

  it("[primitives.filedrop.drag] in WebKit, which lists no type while a file is dragged, a file drag counts for any MIME accept and a text drag does not", () => {
    render(<FileDrop data-testid="zone" accept="image/png">zone</FileDrop>);
    const zone = screen.getByTestId("zone");
    enter(zone, { files: [JSON_FILE], listed: false });
    expect(lit(zone)).toBe(true);
    fireEvent.dragLeave(zone, { dataTransfer: transfer({ files: [JSON_FILE], listed: false }) });
    expect(lit(zone)).toBe(false);
    const text = enter(zone, { strings: { "text/plain": "hello" } });
    expect(lit(zone)).toBe(false);
    expect(text.dropEffect).toBe("none");
  });

  it("[primitives.filedrop.reject] [primitives.filedrop.drag] a zone with onReject takes every drag of files to the drop, so it can tell what it refused", async () => {
    const onFiles = vi.fn();
    const onReject = vi.fn();
    render(<FileDrop data-testid="zone" accept="image/png" onFiles={onFiles} onReject={onReject}>zone</FileDrop>);
    const zone = screen.getByTestId("zone");
    const json = enter(zone, { files: [JSON_FILE] });
    expect(lit(zone)).toBe(true);
    fireEvent.drop(zone, { dataTransfer: json });
    await waitFor(() => expect(names(onReject.mock.calls[0]?.[0])).toEqual(["project.json"]));
    expect(onFiles).not.toHaveBeenCalled();
  });

  it("[primitives.filedrop.nesting] the inner zone takes the drop and the outer one does not hear it", async () => {
    const outer = vi.fn();
    const inner = vi.fn();
    render(<FileDrop data-testid="outer" accept=".json" onFiles={outer}>
      <FileDrop data-testid="inner" accept="image/*" onFiles={inner}>inner</FileDrop>
    </FileDrop>);
    drop(screen.getByTestId("inner"), { files: [PNG] });
    await waitFor(() => expect(inner).toHaveBeenCalledTimes(1));
    expect(outer).not.toHaveBeenCalled();
    drop(screen.getByTestId("inner"), { files: [JSON_FILE] });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(inner).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();
    drop(screen.getByTestId("outer"), { files: [JSON_FILE] });
    await waitFor(() => expect(outer).toHaveBeenCalledTimes(1));
  });

  it("[primitives.filedrop.disabled] a disabled zone takes no drag and no drop, and says so", async () => {
    const onFiles = vi.fn();
    render(<FileDrop data-testid="zone" disabled onFiles={onFiles}>{({ isDisabled }) => `disabled ${isDisabled}`}</FileDrop>);
    const zone = screen.getByTestId("zone");
    drop(zone, { files: [PNG] });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(onFiles).not.toHaveBeenCalled();
    expect(lit(zone)).toBe(false);
    expect(zone.getAttribute("data-disabled")).toBe("true");
    expect(zone.getAttribute("aria-disabled")).toBe("true");
    expect(zone.textContent).toBe("disabled true");
  });

  it("[primitives.filedrop.target] is a div by default, hands its children whether a drag is over it, and takes as, a ref and the caller's own props", () => {
    const ref = createRef<HTMLDivElement>();
    render(<>
      <FileDrop data-testid="zone" ref={ref} className="caller" aria-label="Photos">{({ isDropTarget }) => (isDropTarget ? "over" : "idle")}</FileDrop>
      <FileDrop as="section" data-testid="section">section</FileDrop>
      <Surface as={FileDrop} data-testid="surface" fill="raised">surface</Surface>
    </>);
    const zone = screen.getByTestId("zone");
    expect(zone.tagName).toBe("DIV");
    expect(ref.current).toBe(zone);
    expect(zone.className).toContain("caller");
    expect(zone.getAttribute("aria-label")).toBe("Photos");
    expect(zone.textContent).toBe("idle");
    enter(zone, { files: [PNG] });
    expect(zone.textContent).toBe("over");
    expect(screen.getByTestId("section").tagName).toBe("SECTION");
    expect(screen.getByTestId("surface").getAttribute("data-drop-target")).toBeNull();
    expect(screen.getByTestId("surface").className).not.toBe("");
  });
});

describe("FileDrop as a region", () => {
  it("[primitives.filedrop.region] is a plain region with no role and no Tab stop, so a button inside it is the only one, while a Droppable keeps its own", () => {
    render(<>
      <FileDrop data-testid="zone"><button type="button">Upload</button></FileDrop>
      <FileDrop as="section" data-testid="section">x</FileDrop>
      <Droppable data-testid="droppable">x</Droppable>
    </>);
    for (const id of ["zone", "section"]) {
      expect(screen.getByTestId(id).hasAttribute("role"), id).toBe(false);
      expect(screen.getByTestId(id).hasAttribute("tabindex"), id).toBe(false);
    }
    expect(screen.getAllByRole("button").map((element) => element.textContent)).toEqual(["Upload", "x"]);
    expect(screen.getByTestId("droppable").getAttribute("tabindex")).toBe("0");
  });

  it("[primitives.filedrop.region] still marks a disabled zone with aria-disabled and data-disabled, and takes no tab stop", () => {
    render(<FileDrop disabled data-testid="zone">x</FileDrop>);
    const zone = screen.getByTestId("zone");
    expect([zone.getAttribute("aria-disabled"), zone.getAttribute("data-disabled"), zone.hasAttribute("tabindex")]).toEqual(["true", "true", false]);
  });
});
