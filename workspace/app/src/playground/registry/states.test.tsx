import { describe, expect, it } from "vitest";

import { entryBySlug } from ".";

const sheetOf = (slug: string) => entryBySlug(slug)!.sheet!;

describe("the states a sheet shows", () => {
  it("draws disabled for every mark and for the Slider", () => {
    for (const slug of ["checkbox", "switch", "radio", "slider"]) {
      expect(sheetOf(slug).strips?.some((strip) => strip.key === "disabled"), slug).toBe(true);
    }
  });

  it("draws an off disabled mark beside the chosen one", () => {
    for (const slug of ["checkbox", "switch", "radio"]) {
      expect(sheetOf(slug).strips, slug).toContainEqual({ key: "disabled", with: { checked: false } });
    }
  });

  it("draws the mixed Checkbox", () => {
    expect(sheetOf("checkbox").strips).toContainEqual({ key: "indeterminate" });
  });

  it("leaves the shape of a SegmentControl to the variants that draw a corner", () => {
    const sheet = sheetOf("segment-control");
    expect(sheet.matrix).toBeUndefined();
    const shapes = (sheet.strips ?? []).filter((strip) => strip.key === "shape");
    expect(shapes.map((strip) => strip.with?.variant)).toEqual(["track", "outline"]);
    expect(sheet.strips).toContainEqual({ key: "variant" });
  });
});

describe("the blurbs of the dark colours", () => {
  it("say what a dark off mark and an input frame look like instead of calling them white", () => {
    for (const slug of ["field", "textarea", "select", "checkbox", "radio"]) {
      const { blurb } = entryBySlug(slug)!;
      expect(blurb.ko, slug).toContain("다크");
      expect(blurb.en, slug).toContain("In dark");
    }
    expect(entryBySlug("radio")!.blurb.ko).not.toContain("검은 면");
    expect(entryBySlug("slider")!.blurb.en).not.toContain("on a white face");
  });
});
