// @vitest-environment node

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "../../../..");
const API_DIR = join(ROOT, "workspace/packages/paper-ui/api");
const PAGES = { ko: "docs/get-started/migrating.md", en: "docs/en/get-started/migrating.md" } as const;

type Entries = Record<string, { values?: string[]; types?: string[] }>;
type ApiRecord = { version: string; entries: Entries };

const parts = (version: string) => version.split(/[.-]/).slice(0, 3).map(Number);
const older = (a: string, b: string) => {
  const [x, y] = [parts(a), parts(b)];
  for (let i = 0; i < 3; i += 1) if (x[i] !== y[i]) return x[i]! < y[i]!;
  return false;
};
const read = (file: string) => JSON.parse(readFileSync(file, "utf-8")) as ApiRecord;

const surface = read(join(API_DIR, "surface.json"));
const releasedDir = join(API_DIR, "released");
const previous = existsSync(releasedDir)
  ? readdirSync(releasedDir)
      .filter((file) => file.endsWith(".json"))
      .map((file) => file.slice(0, -".json".length))
      .filter((version) => older(version, surface.version))
      .sort((a, b) => (older(a, b) ? -1 : 1))
      .at(-1)
  : undefined;

const addedSince = (): string[] => {
  if (!previous) return [];
  const before = read(join(releasedDir, `${previous}.json`)).entries;
  const names: string[] = [];
  for (const [entry, now] of Object.entries(surface.entries)) {
    for (const kind of ["values", "types"] as const) {
      const had = new Set(before[entry]?.[kind] ?? []);
      names.push(...(now[kind] ?? []).filter((name) => !had.has(name)));
    }
  }
  return [...new Set(names)];
};

describe.each(Object.entries(PAGES))("the migrating page (%s)", (_locale, file) => {
  const text = readFileSync(join(ROOT, file), "utf-8");

  it("reads a non-empty list of additions when a previous release differs", () => {
    if (previous) expect(addedSince().length).toBeGreaterThan(0);
  });

  it("names every export added since the previous release", () => {
    const missing = addedSince().filter((name) => !new RegExp(`(?<![A-Za-z0-9_])${name}(?![A-Za-z0-9_])`).test(text));
    expect(missing, `added since ${previous ?? "nothing"} but not on the page`).toEqual([]);
  });
});
