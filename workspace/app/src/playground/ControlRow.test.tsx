import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { SiteLocaleProvider, type SiteLocale } from "../site/locale";
import { ControlRow } from "./ControlRow";
import { entryBySlug } from "./registry";

beforeAll(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
});

afterEach(cleanup);

const textInput = (slug: string, key: string, locale: SiteLocale) => {
  const control = entryBySlug(slug)!.controls.find((item) => item.key === key)!;
  render(
    <SiteLocaleProvider initial={locale}>
      <ControlRow control={control} value="" defaults={{}} onChange={() => {}} />
    </SiteLocaleProvider>,
  );
  return screen.getByRole("textbox") as HTMLInputElement;
};

describe("a label override control", () => {
  it("shows the word it falls back to as a placeholder, in the site locale", () => {
    expect(textInput("button", "loadingLabel", "ko").placeholder).toBe("불러오는 중");
    cleanup();
    expect(textInput("field", "showPasswordLabel", "en").placeholder).toBe("Show password");
    cleanup();
    expect(textInput("field", "clearLabel", "en").placeholder).toBe("Clear");
    cleanup();
    expect(textInput("spinner", "label", "en").placeholder).toBe("Loading");
  });

  it("keeps an empty default, so an empty box still means the component's own word", () => {
    for (const [slug, key] of [["button", "loadingLabel"], ["field", "clearLabel"], ["field", "showPasswordLabel"], ["spinner", "label"]] as const) {
      const control = entryBySlug(slug)!.controls.find((item) => item.key === key)!;
      expect(control.kind === "text" && control.initial).toEqual({ ko: "", en: "" });
    }
  });

  it("has no placeholder where the control carries none", () => {
    expect(textInput("link", "children", "en").placeholder).toBe("");
  });
});
