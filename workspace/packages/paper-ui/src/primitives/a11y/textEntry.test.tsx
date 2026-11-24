import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Select } from "../../atoms/Select";
import { isTextEntryTarget } from "./textEntry";

afterEach(cleanup);

const target = (markup: string) => {
  const { container } = render(<div dangerouslySetInnerHTML={{ __html: markup }} />);
  return container.querySelector("[data-t]") as HTMLElement;
};

describe("isTextEntryTarget", () => {
  it("[primitives.a11y.text-entry-target] is true for text-like inputs, textareas and selects", () => {
    for (const type of ["text", "search", "email", "password", "number", "url", "tel", "date"]) expect(isTextEntryTarget(target(`<input data-t type="${type}">`))).toBe(true);
    expect(isTextEntryTarget(target("<input data-t>"))).toBe(true);
    expect(isTextEntryTarget(target("<textarea data-t></textarea>"))).toBe(true);
    expect(isTextEntryTarget(target("<select data-t><option>a</option></select>"))).toBe(true);
  });

  it("[primitives.a11y.text-entry-target] is false for inputs that take no typing, and for disabled and read-only ones", () => {
    for (const type of ["checkbox", "radio", "button", "submit", "reset", "range", "color", "file", "image", "hidden"]) expect(isTextEntryTarget(target(`<input data-t type="${type}">`))).toBe(false);
    expect(isTextEntryTarget(target("<input data-t disabled>"))).toBe(false);
    expect(isTextEntryTarget(target("<textarea data-t readonly></textarea>"))).toBe(false);
    expect(isTextEntryTarget(target("<button data-t>go</button>"))).toBe(false);
    expect(isTextEntryTarget(target("<div data-t>text</div>"))).toBe(false);
  });

  it("[primitives.a11y.text-entry-target] is true inside contenteditable, unless a nearer ancestor turns it off", () => {
    expect(isTextEntryTarget(target('<div contenteditable="true"><b data-t>x</b></div>'))).toBe(true);
    expect(isTextEntryTarget(target("<div contenteditable data-t></div>"))).toBe(true);
    expect(isTextEntryTarget(target('<div contenteditable="plaintext-only" data-t></div>'))).toBe(true);
    expect(isTextEntryTarget(target('<div contenteditable="false" data-t></div>'))).toBe(false);
    expect(isTextEntryTarget(target('<div contenteditable="true"><div contenteditable="false"><i data-t>x</i></div></div>'))).toBe(false);
  });

  it("[primitives.a11y.text-entry-target] is true for text roles, which counts the Select trigger, whose keys are typeahead", () => {
    expect(isTextEntryTarget(target('<div data-t role="textbox"></div>'))).toBe(true);
    expect(isTextEntryTarget(target('<div data-t role="searchbox"></div>'))).toBe(true);
    const { getByRole } = render(<Select aria-label="Pick"><Select.Option value="a">A</Select.Option></Select>);
    expect(isTextEntryTarget(getByRole("combobox"))).toBe(true);
  });

  it("[primitives.a11y.text-entry-target] takes a text node by its parent, and is false for null and for a target that is not a node", () => {
    const element = target('<div contenteditable="true"><span data-t>x</span></div>');
    expect(isTextEntryTarget(element.firstChild)).toBe(true);
    expect(isTextEntryTarget(null)).toBe(false);
    expect(isTextEntryTarget(window)).toBe(false);
    expect(isTextEntryTarget(document)).toBe(false);
  });
});
