import { SURFACE_FILLS, type SurfaceFill } from "@studio-baeks/paper-ui/tokens";

import type { SiteLocale } from "../site/locale";
import { initialState, normalized, type Control, type Spec, type State } from "./registry/schema";

const FILL_ORDER: Record<SurfaceFill, number> = { raised: 0, canvas: 1, sunken: 2 };
export const PREVIEW_BACKGROUNDS = [...[...SURFACE_FILLS].sort((a, b) => FILL_ORDER[a] - FILL_ORDER[b]), "track"] as const;
export type PreviewBackground = (typeof PREVIEW_BACKGROUNDS)[number];
export const PREVIEW_THEMES = ["page", "light", "dark"] as const;
export type PreviewTheme = (typeof PREVIEW_THEMES)[number];
export const PREVIEW_WIDTHS = ["fluid", "390", "768"] as const;
export type PreviewWidth = (typeof PREVIEW_WIDTHS)[number];
export const PREVIEW_DIRS = ["ltr", "rtl"] as const;
export type PreviewDir = (typeof PREVIEW_DIRS)[number];

export type Extras = { bg: PreviewBackground; theme: PreviewTheme; w: PreviewWidth; dir: PreviewDir };
export const DEFAULT_EXTRAS: Extras = { bg: "raised", theme: "page", w: "fluid", dir: "ltr" };

const CHOICES = { bg: PREVIEW_BACKGROUNDS, theme: PREVIEW_THEMES, w: PREVIEW_WIDTHS, dir: PREVIEW_DIRS } as const satisfies Record<keyof Extras, readonly string[]>;
const EXTRA_KEYS = Object.keys(CHOICES) as (keyof Extras)[];

const text = (value: string | boolean | undefined): string => (value === undefined ? "" : value === true ? "1" : value === false ? "0" : encodeURIComponent(value));

export const encodeState = (spec: Spec, state: State, extras: Partial<Extras> = {}, locale: SiteLocale = "ko"): string => {
  const base = normalized(spec, initialState(spec, locale));
  const own = normalized(spec, state);
  const changed = spec.controls.filter((control) => own[control.key] !== base[control.key]);
  const parts = [];
  if (changed.length > 0) parts.push(`c=${changed.map((control) => `${encodeURIComponent(control.key)}:${text(own[control.key])}`).join(",")}`);
  for (const key of EXTRA_KEYS) {
    const value = extras[key];
    if (value !== undefined && value !== DEFAULT_EXTRAS[key]) parts.push(`${key}=${value}`);
  }
  return parts.join("&");
};

const unescape = (value: string): string | undefined => {
  try {
    return decodeURIComponent(value);
  } catch {
    return undefined;
  }
};

const fields = (search: string): Map<string, string> => {
  const found = new Map<string, string>();
  for (const part of search.replace(/^\?/, "").split("&")) {
    const at = part.indexOf("=");
    if (at <= 0) continue;
    const key = part.slice(0, at);
    if (!found.has(key)) found.set(key, part.slice(at + 1));
  }
  return found;
};

const read = (control: Control, value: string): { value: string | boolean | undefined } | undefined => {
  if (control.kind === "bool") return value === "1" ? { value: true } : value === "0" ? { value: false } : undefined;
  if (control.kind === "text") {
    const plain = unescape(value);
    return plain === undefined ? undefined : { value: plain };
  }
  if (value === "") return control.required ? undefined : { value: undefined };
  const plain = unescape(value);
  return plain !== undefined && control.options.includes(plain) ? { value: plain } : undefined;
};

export const decodeState = (spec: Spec, search: string, locale: SiteLocale = "ko"): { state: State; extras: Partial<Extras> } => {
  const given = fields(search);
  const state = normalized(spec, initialState(spec, locale));
  const next: State = { ...state };
  const byKey = new Map(spec.controls.map((control) => [control.key, control]));
  for (const pair of (given.get("c") ?? "").split(",")) {
    const at = pair.indexOf(":");
    if (at <= 0) continue;
    const key = unescape(pair.slice(0, at));
    const control = key === undefined ? undefined : byKey.get(key);
    const parsed = control ? read(control, pair.slice(at + 1)) : undefined;
    if (control && parsed) next[control.key] = parsed.value;
  }
  const extras: Partial<Extras> = {};
  for (const key of EXTRA_KEYS) {
    const value = given.get(key);
    const choice = (CHOICES[key] as readonly string[]).find((option) => option === value);
    if (choice !== undefined) Object.assign(extras, { [key]: choice });
  }
  return { state: normalized(spec, next), extras };
};

export type StateChange = { key: string; label: string; from: string; to: string };

const shown = (spec: Spec, control: Control, value: string | boolean | undefined): string => {
  if (value === undefined) return String(spec.defaults[control.prop] ?? control.rootDefault ?? control.omitted ?? "default");
  return typeof value === "string" && value === "" ? '""' : String(value);
};

export const diffState = (spec: Spec, from: State, to: State): StateChange[] =>
  spec.controls.flatMap((control) =>
    from[control.key] === to[control.key] ? [] : [{ key: control.key, label: control.prop, from: shown(spec, control, from[control.key]), to: shown(spec, control, to[control.key]) }],
  );
