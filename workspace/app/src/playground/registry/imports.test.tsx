import { createElement } from "react";
import { renderHook } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";

import * as paperUi from "@studio-baeks/paper-ui";
import { PaperProvider } from "@studio-baeks/paper-ui";
import * as vocabulary from "@studio-baeks/paper-ui/tokens";

import { REGISTRY, codeOf, importsOf, initialState, normalized, type Entry } from ".";

beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
});

const wrapper = ({ children }: { children?: React.ReactNode }) => createElement(PaperProvider, null, children);
const importsFor = (entry: Entry) => {
  const harness = renderHook(() => entry.useHarness(), { wrapper }).result.current;
  const state = normalized(entry, initialState(entry));
  return { imports: importsOf(entry, state, harness), code: codeOf(entry, state, harness) };
};

const NAMES = /import \{([^}]*)\} from "([^"]+)";/g;
const parsed = (imports: string) => [...imports.matchAll(NAMES)].map(([, names, from]) => ({ from: from!, names: names!.split(",").map((name) => name.trim()).filter(Boolean) }));

describe("importsOf", () => {
  it.each(REGISTRY.map((entry) => [entry.slug, entry] as const))("%s: imports only runtime exports, sorted, and none of the page's own parts", (_slug, entry) => {
    const { imports } = importsFor(entry);
    const lines = parsed(imports);
    for (const { from, names } of lines) {
      const module: object = from === "@studio-baeks/paper-ui" ? paperUi : vocabulary;
      expect(names).toEqual([...names].sort());
      for (const name of names) {
        expect(name in module, `${name} is exported from ${from}`).toBe(true);
        expect(Object.keys(entry.parts ?? {})).not.toContain(name);
      }
    }
    expect(lines.map((line) => line.from)).toEqual(["@studio-baeks/paper-ui", "@studio-baeks/paper-ui/tokens"].filter((from) => lines.some((line) => line.from === from)));
  });

  it("imports every package component the printed code writes as a tag", () => {
    const { imports, code } = importsFor(REGISTRY.find((entry) => entry.slug === "button")!);
    expect(parsed(imports)[0]!.names).toContain("Button");
    expect(code).toContain("<Button");
  });

  it("names a part the page declares itself in no import", () => {
    const owner = REGISTRY.find((entry) => Object.keys(entry.parts ?? {}).length > 0);
    expect(owner, "some entry declares parts").toBeDefined();
    if (!owner) return;
    const { imports } = importsFor(owner);
    for (const part of Object.keys(owner.parts ?? {})) expect(imports).not.toMatch(new RegExp(`\\b${part}\\b`));
  });
});
