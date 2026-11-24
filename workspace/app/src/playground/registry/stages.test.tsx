import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { entryBySlug, initialState } from ".";
import { narrow, wide } from "./entries/examples.css";

const entry = (slug: string) => entryBySlug(slug)!;

describe("the date specimens", () => {
  it("stages the DateRangePicker wide enough to print its whole default range", () => {
    const { Stage } = entry("date-range-picker");
    const html = renderToStaticMarkup(createElement(Stage!, { subject: createElement("span"), state: {}, harness: undefined }));
    expect(html).toContain(wide);
    expect(html).not.toContain(narrow);
  });

  it("types a date control as a string instead of listing its sample days", () => {
    for (const slug of ["calendar", "date-picker", "range-calendar", "date-range-picker"]) {
      const control = entry(slug).controls.find((item) => item.key === "defaultValue")!;
      expect(control.type, slug).toBeTruthy();
      expect(control.type, slug).not.toMatch(/^\d{4}-/);
    }
    expect(entry("calendar").controls.find((item) => item.key === "defaultValue")!.type).toBe("string");
    expect(entry("date-picker").controls.find((item) => item.key === "defaultValue")!.type).toBe("string");
  });
});

describe("the Surface specimen", () => {
  it("starts with its line drawn, so a raised face on a raised stage can be seen", () => {
    expect(initialState(entry("surface")).border).toBe("true");
  });
});
