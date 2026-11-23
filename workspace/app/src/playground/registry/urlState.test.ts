import { describe, expect, it } from "vitest";

import { DEFAULT_EXTRAS, decodeState, diffState, encodeState } from "../urlState";
import { REGISTRY, initialState, normalized, type Control, type Entry, type State } from ".";

const other = (control: Control, value: State[string]): State[string] => {
  if (control.kind === "bool") return !value;
  if (control.kind === "text") return `${String(value)}, a:b&c=d %`;
  return control.options.find((option) => option !== value) ?? value;
};

const states = (entry: Entry): State[] => {
  const base = normalized(entry, initialState(entry));
  const each = entry.controls.map((control) => normalized(entry, { ...base, [control.key]: other(control, base[control.key]) }));
  const all = normalized(entry, Object.fromEntries(entry.controls.map((control) => [control.key, other(control, base[control.key])])));
  return [...each, all];
};

describe("encodeState and decodeState", () => {
  it.each(REGISTRY.map((entry) => [entry.slug, entry] as const))("%s: a changed state encodes and decodes back to the same state", (_slug, entry) => {
    for (const state of states(entry)) {
      const query = encodeState(entry, state);
      expect(decodeState(entry, `?${query}`).state).toEqual(normalized(entry, state));
    }
  });

  it.each(REGISTRY.map((entry) => [entry.slug, entry] as const))("%s: the initial state encodes to an empty string", (_slug, entry) => {
    expect(encodeState(entry, initialState(entry))).toBe("");
    expect(encodeState(entry, initialState(entry), DEFAULT_EXTRAS)).toBe("");
    expect(decodeState(entry, "")).toEqual({ state: normalized(entry, initialState(entry)), extras: {} });
  });

  it.each(REGISTRY.map((entry) => [entry.slug, entry] as const))("%s: garbage decodes to the initial state", (_slug, entry) => {
    const initial = normalized(entry, initialState(entry));
    for (const garbage of ["?c=", "?c=,,:,::", "?c=%E0%A4%A:x", "?c=nope:1,__proto__:x&theme=pink&w=999&dir=up&bg=void", "?%%%", "c=variant:", "&&&=&"]) {
      expect(decodeState(entry, garbage)).toEqual({ state: initial, extras: {} });
    }
  });

  it("names the changed controls with their values and leaves the unchanged ones out", () => {
    const button = REGISTRY.find((entry) => entry.slug === "button")!;
    expect(encodeState(button, { ...initialState(button), variant: "soft" })).toBe("c=variant:soft");
  });

  it("drops an option the control does not offer and keeps the valid ones", () => {
    const button = REGISTRY.find((entry) => entry.slug === "button")!;
    const { state } = decodeState(button, "?c=variant:nonsense,size:lg,unknown:1");
    expect(state.variant).toBe(normalized(button, initialState(button)).variant);
    expect(state.size).toBe("lg");
    expect(state).not.toHaveProperty("unknown");
  });

  it("carries the preview options and ignores values outside their choices", () => {
    const button = REGISTRY.find((entry) => entry.slug === "button")!;
    const query = encodeState(button, initialState(button), { theme: "dark", dir: "rtl", w: "390", bg: "sunken" });
    expect(query).toBe("bg=sunken&theme=dark&w=390&dir=rtl");
    expect(decodeState(button, `?${query}`).extras).toEqual({ theme: "dark", dir: "rtl", w: "390", bg: "sunken" });
    expect(decodeState(button, "?theme=dark&w=500&dir=ltr").extras).toEqual({ theme: "dark", dir: "ltr" });
  });
});

describe("diffState", () => {
  const button = REGISTRY.find((entry) => entry.slug === "button")!;
  const base = normalized(button, initialState(button));

  it("names each control whose value differs, with both values", () => {
    expect(diffState(button, base, { ...base, variant: "soft" })).toEqual([expect.objectContaining({ key: "variant", label: "variant", to: "soft" })]);
  });

  it("is empty for equal states and reports a control once", () => {
    expect(diffState(button, base, { ...base })).toEqual([]);
    expect(diffState(button, base, { ...base, variant: "soft", size: "lg" }).map((change) => change.key)).toEqual(["variant", "size"]);
  });
});
