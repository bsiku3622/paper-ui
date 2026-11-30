import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fireEvent, render, renderHook } from "@testing-library/react";
import { resolve } from "node:path";
import ts from "typescript";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { PaperProvider } from "@studio-baeks/paper-ui";
import * as vocabulary from "@studio-baeks/paper-ui/tokens";

import { SiteLocaleProvider } from "../../site/locale";
import { PLAYGROUND_NAV, slugOf } from "../../site/site-map";
import { REGISTRY, codeOf, initialState, normalized, stateFromCode, type Control, type Entry, type State } from ".";
import { parseOpeningTag } from "./jsx";
import { BOARDS } from "../Boards";
import { VariantSheet } from "../Reference";
import { StateStrip } from "../StateStrip";

const FILES = import.meta.glob("./entries/*.tsx", { eager: true });
const SOURCES = import.meta.glob<string>("./entries/*.tsx", { query: "?raw", import: "default", eager: true });

beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
});

const wrapper = ({ children }: { children?: React.ReactNode }) => createElement(PaperProvider, null, children);
const harnesses = new Map<string, unknown>();
const harnessOf = (entry: Entry): unknown => {
  if (!harnesses.has(entry.slug)) harnesses.set(entry.slug, renderHook(() => entry.useHarness(), { wrapper }).result.current);
  return harnesses.get(entry.slug);
};

const IDS = /«[^»]*»|_r_[a-z0-9]+_|:r[a-z0-9]+:/gi;
const markup = (node: ReactElement) => renderToStaticMarkup(createElement(PaperProvider, null, node)).replace(IDS, "ID");

const base = (entry: Entry): State => normalized(entry, initialState(entry));
const withKey = (entry: Entry, key: string, value: string | boolean | undefined): State => normalized(entry, { ...base(entry), [key]: value });

const SAMPLE_TEXTS = ["샘플 text", 'a "quoted" {brace} <tag>', ""];
const valuesOf = (control: Control): (string | boolean | undefined)[] => {
  if (control.kind === "bool") return [true, false];
  if (control.kind === "enum") return control.required ? [...control.options] : [undefined, ...control.options];
  return SAMPLE_TEXTS;
};

const vocabularyOf = (name: string): readonly string[] => (vocabulary as unknown as Record<string, readonly string[]>)[name]!;
const enums = REGISTRY.flatMap((entry) => entry.controls.flatMap((control) => (control.kind === "enum" ? [{ entry, control }] : [])));

describe("the references under an Atom", () => {
  const axesOf = (entry: Entry) => [
    ...(entry.sheet?.matrix ? [entry.sheet.matrix.rows, entry.sheet.matrix.columns] : []),
    ...(entry.sheet?.strips ?? []).flatMap((strip) => [strip.key, ...Object.keys(strip.with ?? {})]),
  ];

  it("[app.playground.reference] crosses and moves only the selects and switches of its own entry, two different ones in a crossing", () => {
    for (const entry of REGISTRY.filter((candidate) => candidate.sheet)) {
      if (entry.part === "primitives") expect(entry.sheet?.matrix, entry.name).toBeUndefined();
      for (const key of axesOf(entry)) expect(entry.controls.find((control) => control.key === key)?.kind, `${entry.name}.${key}`).toMatch(/^(enum|bool)$/);
      if (entry.sheet?.matrix) expect(entry.sheet.matrix.rows, entry.name).not.toBe(entry.sheet.matrix.columns);
    }
  });

  it("[app.playground.reference] gives every Atom with a select of its own a sheet", () => {
    for (const entry of REGISTRY.filter((candidate) => candidate.part === "atoms")) {
      if (entry.controls.some((control) => control.kind === "enum" && control.target === undefined)) expect(entry.sheet, entry.name).toBeDefined();
    }
  });

  it("[app.playground.reference] names the type a switch stands for when it puts an example in a slot", () => {
    for (const entry of REGISTRY) {
      for (const control of entry.controls) if (control.kind === "bool" && control.example !== undefined) expect(control.type, `${entry.name}.${control.prop}`).toBeDefined();
    }
  });

  it("[app.playground.reference] draws every sheet as a picture nothing can reach, without an error", () => {
    for (const entry of REGISTRY.filter((candidate) => candidate.sheet)) {
      const sheet = markup(createElement(VariantSheet, { entry, harness: harnessOf(entry), ground: "raised" }));
      const dom = new DOMParser().parseFromString(sheet, "text/html");
      const card = dom.querySelector("[data-testid=variant-sheet]");
      expect(card, entry.name).not.toBeNull();
      expect(card?.hasAttribute("inert"), entry.name).toBe(false);
      const drawing = card?.querySelector("[inert]");
      expect(drawing?.getAttribute("aria-hidden"), entry.name).toBe("true");
    }
 }, 60_000);
});

describe("REGISTRY", () => {
  const items = PLAYGROUND_NAV.filter((group) => group.id !== "foundations").flatMap((group) => group.sections.flatMap((section) => section.items));

  it("is the site map's Primitives, Utilities, Atoms and Components one for one, in order", () => {
    expect(REGISTRY.map((entry) => entry.name)).toEqual(items.map((item) => item.name));
    expect(REGISTRY.map((entry) => entry.slug)).toEqual(items.map((item) => slugOf(item.name)));
  });

  it("has a file for each entry and no file without one", () => {
    expect(Object.keys(FILES).sort()).toEqual(REGISTRY.map((entry) => `./entries/${entry.slug}.tsx`).sort());
  });

  it("takes the group of each entry from the sidebar section it sits in", () => {
    const sections = PLAYGROUND_NAV.filter((group) => group.id !== "foundations").flatMap((group) => group.sections.map((section) => ({ group, section })));
    for (const entry of REGISTRY) {
      const home = sections.find(({ section }) => section.items.some((item) => item.slug === entry.slug))!;
      expect(entry.group, entry.name).toBe(home.section.label || home.group.label);
      expect(entry.part, entry.name).toBe(home.group.id);
    }
  });

  it("writes blurbs without digits", () => {
    for (const entry of REGISTRY) for (const blurb of Object.values(entry.blurb)) expect(blurb, entry.name).toMatch(/^[^0-9]*$/);
  });

  it("gives each control one key per entry", () => {
    for (const entry of REGISTRY) {
      const keys = entry.controls.map((control) => control.key);
      expect(new Set(keys).size, entry.name).toBe(keys.length);
    }
  });

  it("leaves no hand-typed option list and no size ladder literal in the entries", () => {
    for (const [file, source] of Object.entries(SOURCES)) {
      expect(source, file).not.toMatch(/options:\s*\[/);
      expect(source, file).not.toMatch(/\[\s*"sm",\s*"md",\s*"lg"\s*\]/);
    }
  });
});

describe("enum options", () => {
  it("equal the vocabulary constant they are bound to", () => {
    for (const { entry, control } of enums) {
      if (control.kind !== "enum" || control.source.kind !== "vocabulary") continue;
      expect(control.options, `${entry.name}.${control.prop}`).toEqual(vocabularyOf(control.source.name));
    }
  });

  it("stay inside the vocabulary constant of a subset, plus the values it names beyond it, and say why they leave values out", () => {
    for (const { entry, control } of enums) {
      if (control.kind !== "enum" || control.source.kind !== "subset") continue;
      const all = vocabularyOf(control.source.name);
      const plus = control.source.plus ?? [];
      for (const option of plus) expect(all, `${entry.name}.${control.prop} ${option}`).not.toContain(option);
      expect(control.options.length - plus.length, `${entry.name}.${control.prop}`).toBeLessThan(all.length);
      for (const option of control.options) expect([...all, ...plus], `${entry.name}.${control.prop} ${option}`).toContain(option);
      expect(control.source.reason, `${entry.name}.${control.prop}`).not.toBe("");
    }
  });

  it("explain a component-local list or a sample", () => {
    for (const { entry, control } of enums) {
      if (control.kind !== "enum") continue;
      const label = `${entry.name}.${control.prop}`;
      if (control.source.kind === "local" || control.source.kind === "sample") expect(control.source.reason, label).not.toBe("");
    }
  });

  it("repeat no option and keep the initial one among them", () => {
    for (const { entry, control } of enums) {
      if (control.kind !== "enum") continue;
      expect(new Set(control.options).size, `${entry.name}.${control.prop}`).toBe(control.options.length);
      if (control.initial !== undefined) expect(control.options, `${entry.name}.${control.prop}`).toContain(control.initial);
    }
  });
});

describe("code", () => {
  it("prints every entry's first view without a name missing", () => {
    for (const entry of REGISTRY) expect(codeOf(entry, base(entry), harnessOf(entry)).split("\n\n").at(-1), entry.name).toMatch(/^</);
  });

  it("reads back what it printed, for every control and every value", () => {
    let checked = 0;
    for (const entry of REGISTRY) {
      for (const control of entry.controls) {
        for (const value of valuesOf(control)) {
          const state = withKey(entry, control.key, value);
          const result = stateFromCode(entry, codeOf(entry, state, harnessOf(entry)), state);
          const label = `${entry.name}.${control.key}=${String(value)}`;
          expect("error" in result ? result.error : result.state, label).toEqual(state);
          checked += 1;
        }
      }
    }
    expect(checked).toBeGreaterThan(400);
  });

  it("prints the checked mark controls as defaultChecked, with no readOnly, and the preview clicks", () => {
    for (const slug of ["checkbox", "switch", "radio"]) {
      const entry = REGISTRY.find((item) => item.slug === slug)!;
      const on = withKey(entry, "checked", true);
      const code = codeOf(entry, on, harnessOf(entry));
      expect(code, slug).toContain("defaultChecked");
      expect(code, slug).not.toMatch(/readOnly|\bchecked\b/);
      expect(codeOf(entry, withKey(entry, "checked", false), harnessOf(entry)), slug).not.toContain("defaultChecked");
      const { container, unmount } = render(createElement(PaperProvider, null, entry.subject(withKey(entry, "checked", false), harnessOf(entry), "ko")));
      const input = container.querySelector("input")!;
      expect(input.checked, slug).toBe(false);
      fireEvent.click(input);
      expect(input.checked, slug).toBe(true);
      unmount();
    }
  });

  it("prints the FocusScope autoFocus control as the autoFocus prop", () => {
    const entry = REGISTRY.find((item) => item.slug === "focus-scope")!;
    expect(codeOf(entry, withKey(entry, "autoFocus", true), harnessOf(entry))).toContain("autoFocus");
    expect(codeOf(entry, withKey(entry, "autoFocus", false), harnessOf(entry))).not.toContain("autoFocus");
  });

  it("prints a prop equal to the component's own default as no prop at all", () => {
    for (const { entry, control } of enums) {
      const own = entry.defaults[control.prop];
      if (own === undefined || control.kind !== "enum" || !control.options.includes(String(own))) continue;
      const state: State = { ...base(entry), [control.key]: String(own) };
      const tag = parseOpeningTag(codeOf(entry, state, harnessOf(entry)), control.target ?? entry.name);
      expect(tag, `${entry.name}.${control.prop}`).toBeDefined();
      expect(Object.keys(tag!.attrs), `${entry.name}.${control.prop}`).not.toContain(control.prop);
    }
  });

  it("refuses code it cannot read and tells which part", () => {
    const box = REGISTRY.find((entry) => entry.slug === "box")!;
    const button = REGISTRY.find((entry) => entry.slug === "button")!;
    expect(stateFromCode(box, "const x = 1;", base(box))).toEqual({ error: "Box JSX를 읽을 수 없습니다." });
    expect(stateFromCode(button, '<Button variant="bogus">x</Button>', base(button))).toHaveProperty("error");
    expect(stateFromCode(button, '<Button size={size}>x</Button>', base(button))).toHaveProperty("error");
  });

  it("reads a prop wherever it sits in the tag", () => {
    const button = REGISTRY.find((entry) => entry.slug === "button")!;
    const code = '<Button\n  accent="error"\n  onClick={() => { go("}"); }}\n  size="lg" loading disabled={false}>저장</Button>';
    const result = stateFromCode(button, code, base(button));
    expect(result).toEqual({ state: expect.objectContaining({ accent: "error", size: "lg", loading: true, disabled: false, children: "저장" }) });
  });
});

describe("defaults", () => {
  it("make no difference to the markup when a select states them", () => {
    for (const { entry, control } of enums) {
      const own = entry.defaults[control.prop];
      if (own === undefined || control.kind !== "enum") continue;
      const harness = harnessOf(entry);
      const omitted = { ...base(entry), [control.key]: undefined };
      const stated = { ...base(entry), [control.key]: String(own) };
      expect(markup(entry.subject(stated, harness, "ko")), `${entry.name}.${control.prop}`).toBe(markup(entry.subject(omitted, harness, "ko")));
    }
  });

  it("are a value the control offers", () => {
    for (const { entry, control } of enums) {
      const own = entry.defaults[control.prop];
      if (own !== undefined && control.kind === "enum") expect(control.options, `${entry.name}.${control.prop}`).toContain(String(own));
    }
  });

  it("let a root default name itself on the select without becoming a stated default", () => {
    const rooted = enums.filter(({ control }) => control.rootDefault !== undefined);
    expect(rooted.length).toBeGreaterThan(0);
    for (const { entry, control } of rooted) {
      if (control.kind !== "enum") continue;
      expect(control.options, `${entry.name}.${control.prop}`).toContain(control.rootDefault);
      expect(entry.defaults[control.prop], `${entry.name}.${control.prop}`).toBeUndefined();
    }
  });

  it("let an inheriting prop name its omission without a stated default or an option of that name", () => {
    const inheriting = enums.filter(({ control }) => control.omitted !== undefined);
    expect(inheriting.length).toBeGreaterThan(0);
    for (const { entry, control } of inheriting) {
      if (control.kind !== "enum") continue;
      expect(control.options, `${entry.name}.${control.prop}`).not.toContain(control.omitted);
      expect(control.rootDefault, `${entry.name}.${control.prop}`).toBeUndefined();
      expect(entry.defaults[control.prop], `${entry.name}.${control.prop}`).toBeUndefined();
    }
  });

  it("leave every prop without a default changing the markup, option by option", () => {
    for (const entry of REGISTRY) {
      const harness = harnessOf(entry);
      for (const control of entry.controls) {
        if (control.kind === "text" || control.behaviorOnly || entry.defaults[control.prop] !== undefined || (control.kind === "enum" && control.required)) continue;
        const omitted = markup(entry.subject({ ...base(entry), [control.key]: control.kind === "bool" ? false : undefined }, harness, "ko"));
        const values = control.kind === "bool" ? [true] : control.options;
        const unchanged = values.filter((value) => markup(entry.subject({ ...base(entry), [control.key]: value }, harness, "ko")) === omitted);
        expect(unchanged.length, `${entry.name}.${control.prop} leaves ${JSON.stringify(unchanged)} as omitted`).toBe(control.derived ? 1 : 0);
      }
    }
  });
});

describe("stage", () => {
  it("contains the subject's markup", () => {
    for (const entry of REGISTRY) {
      const { Stage } = entry;
      const harness = harnessOf(entry);
      const state = base(entry);
      const subject = entry.subject(state, harness, "ko");
      if (!Stage) continue;
      const staged = markup(createElement(Stage, { subject, state, harness }));
      if (entry.gated) {
        expect(entry.gated, entry.name).not.toBe("");
        continue;
      }
      expect(staged, entry.name).toContain(markup(subject));
    }
  });
});

describe("English", () => {
  const HANGUL = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/;
  const english = ({ children }: { children?: React.ReactNode }) => <SiteLocaleProvider initial="en"><PaperProvider>{children}</PaperProvider></SiteLocaleProvider>;

  it("says every blurb in English", () => {
    for (const entry of REGISTRY) expect(entry.blurb.en, entry.name).not.toMatch(HANGUL);
  });

  it("draws every example, its code and its controls' words in English", () => {
    for (const entry of REGISTRY) {
      const harness = renderHook(() => entry.useHarness(), { wrapper: english }).result.current;
      const state = normalized(entry, initialState(entry, "en"));
      expect(markup(entry.subject(state, harness, "en")), entry.name).not.toMatch(HANGUL);
      expect(codeOf(entry, state, harness, "en"), entry.name).not.toMatch(HANGUL);
      for (const control of entry.controls) {
        if (control.example) expect(control.example.en, `${entry.name}.${control.prop}`).not.toMatch(HANGUL);
        if (control.kind === "text") expect(control.initial.en, `${entry.name}.${control.prop}`).not.toMatch(HANGUL);
      }
    }
  });

  it("prints no English aria-label in the Korean code", () => {
    for (const entry of REGISTRY) {
      const code = codeOf(entry, base(entry), harnessOf(entry), "ko");
      expect(code, entry.name).not.toMatch(/aria-label="[A-Za-z][A-Za-z ]*"/);
    }
  });

  describe("the controls added for the registry audit", () => {
    const entryOf = (slug: string) => REGISTRY.find((entry) => entry.slug === slug)!;
    const draw = (slug: string, patch: State, locale: "ko" | "en" = "ko") => {
      const entry = entryOf(slug);
      const state = normalized(entry, { ...base(entry), ...patch });
      const harness = harnessOf(entry);
      return { html: markup(entry.subject(state, harness, locale)), code: codeOf(entry, state, harness, locale) };
    };

    it("lets Icon leave its label off and draw a hidden decoration", () => {
      expect(draw("icon", { label: true }).html).toContain('role="img"');
      const off = draw("icon", { label: false });
      expect(off.html).not.toContain("aria-label");
      expect(off.code).not.toContain("aria-label");
    });

    it("lets Link stand on a button", () => {
      const on = draw("link", { as: "button" });
      expect(on.html).toMatch(/^<button/);
      expect(on.code).toContain('as="button"');
      expect(draw("link", { as: "a" }).html).toMatch(/^<a/);
    });

    it("prints Slider\'s origin and min", () => {
      const on = draw("slider", { origin: true, min: true });
      expect(on.code).toContain("origin={0}");
      expect(on.code).toContain("min={-100}");
      expect(draw("slider", { origin: false }).code).not.toContain("origin");
      expect(draw("slider", { step: "5" }).code).toContain("step={5}");
    });

    it("draws Progress without a value and prints no max", () => {
      const on = draw("progress", { value: true });
      expect(on.html).toContain('value="0.6"');
      expect(on.code).not.toContain("max=");
      const off = draw("progress", { value: false });
      expect(off.html).not.toContain("value=");
      expect(off.code).not.toContain("value=");
    });

    it("gives Textarea a shape without pill", () => {
      const shape = entryOf("textarea").controls.find((control) => control.key === "shape");
      expect(shape?.kind).toBe("enum");
      if (shape?.kind === "enum") expect(shape.options).not.toContain("pill");
      expect(draw("textarea", { shape: "small" }).code).toContain('shape="small"');
    });

    it("prints Grid's gap, rows and autoFlow", () => {
      const code = draw("grid", { gap: "lg", autoFlow: "column", rows: "2" }).code;
      expect(code).toContain('gap="lg"');
      expect(code).toContain('autoFlow="column"');
      expect(code).toContain("rows={2}");
    });

    it("lets IconButton stand on a link and Button leave selected unset", () => {
      expect(draw("icon-button", { as: "a" }).html).toMatch(/^<a/);
      const selected = entryOf("button").controls.find((control) => control.key === "selected");
      expect(selected?.kind === "bool" && selected.type).toBe("boolean");
    });

    it("passes Selectable's role through", () => {
      expect(draw("selectable", { role: "switch" }).html).toContain('role="switch"');
    });

    it("draws Draggable's transfer mode with items to carry and no move-only render prop", () => {
      const move = draw("draggable", { mode: "move" });
      expect(move.code).toContain("position");
      const transfer = draw("draggable", { mode: "transfer" });
      expect(transfer.code).toContain('mode="transfer"');
      expect(transfer.code).toContain("getItems");
      expect(transfer.code).not.toContain("position");
      expect(transfer.html).not.toContain("translate");
      expect(transfer.html).toContain("전달한 횟수: ");
    });

    it("prints Floating's placement, offsets, flip, closeOnBlur and keyboardDismissDisabled on the popover", () => {
      const code = draw("floating", { placement: "top end", offset: "lg", crossOffset: "md", flip: false, closeOnBlur: true, keyboardDismissDisabled: true }).code;
      for (const part of ['placement="top end"', 'offset="lg"', 'crossOffset="md"', "flip={false}", "closeOnBlur", "keyboardDismissDisabled"]) expect(code).toContain(part);
      const modal = draw("floating", { presentation: "modal", placement: "top end" }).code;
      expect(modal).not.toContain("placement");
    });

    it("prints FocusScope's three options from its switches", () => {
      expect(draw("focus-scope", {}).code).toContain("<FocusScope contain restoreFocus autoFocus>");
      const off = draw("focus-scope", { contain: false, restoreFocus: false, autoFocus: false }).code;
      expect(off).toContain("<FocusScope>");
    });

    it("wraps the Theme sample in a PaperProvider that carries controlShape", () => {
      const on = draw("theme", { controlShape: "small" });
      expect(on.code).toContain('<PaperProvider controlShape="small">');
      expect(draw("theme", {}).code).not.toContain("controlShape");
      expect(on.html).not.toBe(draw("theme", {}).html);
    });

    it("draws SegmentControl's dir", () => {
      expect(draw("segment-control", { dir: "rtl" }).code).toContain('dir="rtl"');
    });
  });

  it("reads a broken code panel's error in English", () => {
    const box = REGISTRY.find((entry) => entry.slug === "box")!;
    expect(stateFromCode(box, "const x = 1;", base(box), "en")).toEqual({ error: "Box JSX cannot be read." });
  });
});

describe("Foundations pages", () => {
  it("[app.playground.foundations-render] each of the five draws its heading and its sections without an error", async () => {
    const { render, screen } = await import("@testing-library/react");
    const { MemoryRouter, Route, Routes } = await import("react-router-dom");
    const { Foundations } = await import("../foundations");
    const { FOUNDATIONS } = await import("../../site/site-map");
    expect(FOUNDATIONS).toHaveLength(5);
    const errors: unknown[][] = [];
    const spy = vi.spyOn(console, "error").mockImplementation((...args) => void errors.push(args));
    for (const { id, label } of FOUNDATIONS) {
      const view = render(
        <PaperProvider>
          <MemoryRouter initialEntries={[`/playground/foundations/${id}`]}>
            <Routes>
              <Route path="/playground/foundations/:section" element={<Foundations />} />
            </Routes>
          </MemoryRouter>
        </PaperProvider>,
      );
      expect(screen.getByRole("heading", { level: 1, name: label }), id).toBeTruthy();
      expect(view.container.querySelectorAll("section, h2").length, `${id} draws sections`).toBeGreaterThan(0);
      view.unmount();
    }
    spy.mockRestore();
    expect(errors).toEqual([]);
  });
});

describe("the state strip under an Atom", () => {
  const stripOf = (entry: Entry) => markup(createElement(SiteLocaleProvider, null, createElement(StateStrip, { entry, state: base(entry), harness: harnessOf(entry), ground: "raised" })));

  it("[app.playground.states-strip] draws one inert cell per state of the Overview board, in the same order, for every sized Atom", () => {
    for (const board of BOARDS) {
      const entry = REGISTRY.find((candidate) => candidate.slug === board.slug)!;
      const html = stripOf(entry);
      if (board.states.length === 0) {
        expect(html, entry.name).toBe("");
        continue;
      }
      expect(Array.from(html.matchAll(/data-state="([a-z]+)"/g), (match) => match[1]), entry.name).toEqual([...board.states]);
      expect(html, entry.name).toContain('inert=""');
      expect(html, entry.name).toContain('aria-hidden="true"');
    }
  });

  it("[app.playground.states-strip] draws nothing for a page that is not a sized Atom", () => {
    for (const entry of REGISTRY.filter((candidate) => !BOARDS.some((board) => board.slug === candidate.slug))) expect(stripOf(entry), entry.name).toBe("");
  });
});

describe("the controls of an entry", () => {
  const PACKAGE = `${resolve(import.meta.dirname, "../../../../packages/paper-ui")}/`;
  const INHERITED: Record<string, string> = { "data-testid": "goes to the visible box (Atom contract), which a sample has no reason to name", className: "goes to the visible box (Atom contract), which a sample has no reason to restyle", style: "goes to the visible box (Atom contract), which a sample has no reason to restyle", ref: "goes to the element that carries the meaning, which a sample never reads" };

  let tables: Map<string, ReadonlySet<string>> | undefined;
  const ownProps = (): Map<string, ReadonlySet<string>> => {
    if (tables) return tables;
    const config = ts.getParsedCommandLineOfConfigFile(`${PACKAGE}tsconfig.json`, {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} })!;
    const program = ts.createProgram({ rootNames: [`${PACKAGE}src/index.ts`], options: config.options });
    const checker = program.getTypeChecker();
    const exported = checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(`${PACKAGE}src/index.ts`)!)!);
    tables = new Map();
    for (const symbol of exported) {
      if (!symbol.name.endsWith("Props")) continue;
      const type = checker.getDeclaredTypeOfSymbol(symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol);
      const names = new Set<string>();
      for (const part of type.isUnion() ? type.types : [type]) {
        for (const prop of checker.getPropertiesOfType(part)) {
          if (prop.declarations?.some((declaration) => declaration.getSourceFile().fileName.startsWith(PACKAGE))) names.add(prop.name);
        }
      }
      tables.set(symbol.name, names);
    }
    return tables;
  };
  const typesOf = (entry: Entry): string[] => {
    if (entry.props) return [...entry.props];
    const table = ownProps();
    const targets = entry.controls.flatMap((control) => (control.target?.startsWith(`${entry.name}.`) ? [control.target] : []));
    return [...new Set([entry.name, ...targets])].map((name) => `${name.replace(/[.\s]/g, "")}Props`).filter((name) => table.has(name));
  };
  const required = (entry: Entry): string[] => {
    const table = ownProps();
    const names = new Set<string>();
    for (const type of typesOf(entry)) {
      expect(table.has(type), `${entry.name} names ${type}`).toBe(true);
      for (const prop of table.get(type)!) names.add(prop);
    }
    return [...names];
  };

  const problemsOf = (entry: Pick<Entry, "name" | "controls" | "omitted">, own: string[]): string[] => {
    const controlled = new Set(entry.controls.map((control) => control.prop));
    const reasons: Record<string, string> = { ...INHERITED, ...entry.omitted };
    const problems: string[] = [];
    for (const prop of own) if (!controlled.has(prop) && !reasons[prop]) problems.push(`${entry.name}.${prop} has neither a control nor a reason`);
    for (const [prop, reason] of Object.entries(entry.omitted ?? {})) {
      if (!own.includes(prop)) problems.push(`${entry.name}.${prop} is omitted but is no prop`);
      if (controlled.has(prop)) problems.push(`${entry.name}.${prop} has a control and a reason`);
      if (reason === "") problems.push(`${entry.name}.${prop} has an empty reason`);
    }
    return problems;
  };

  it("cover every prop the entry's component owns with a control or a reason, and give a reason only for a prop that exists", () => {
    expect(REGISTRY.flatMap((entry) => problemsOf(entry, required(entry)))).toEqual([]);
  }, 120_000);

  it("reports a prop with no control and no reason, and a reason for a prop that does not exist", () => {
    const fake = { name: "Fake", controls: [{ prop: "tone" }] as unknown as Control[], omitted: { ghost: "not a prop" } };
    expect(problemsOf(fake, ["tone", "size"])).toEqual(["Fake.size has neither a control nor a reason", "Fake.ghost is omitted but is no prop"]);
  });
});
