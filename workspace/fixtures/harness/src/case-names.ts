export const CASE_NAMES = ["geometry", "control", "carry", "theme", "layers", "layout", "elevation", "typography", "motion", "press", "states", "marks", "ground", "drag", "overrides", "provider-overrides", "exports", "accents", "provider", "shapes", "sidebar", "table", "panel", "dialog", "progress", "file", "filedrop", "molecules", "tabs", "toolbar", "rtl"] as const;

export type CaseName = (typeof CASE_NAMES)[number];
