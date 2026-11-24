// @vitest-environment node

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { INVENTORY } from "@studio-baeks/paper-ui";

const DOCS_DIR = join(import.meta.dirname, "../../../../docs");
const PAGES = { ko: "guides/choosing.md", en: "en/guides/choosing.md" } as const;

const PARTS = [
  ...Object.values(INVENTORY.primitives).flatMap((group) => [...group.components]),
  ...INVENTORY.atoms,
  ...INVENTORY.molecules,
  ...INVENTORY.components,
];
const ANATOMY = Object.entries(INVENTORY.anatomy).flatMap(([root, parts]) => parts.map((part) => `${root}.${part}`));
const KNOWN = new Set<string>([...PARTS, ...ANATOMY, ...INVENTORY.polymorphic]);

const sections = (text: string) => text.split(/^## /m).slice(1).map((section) => ({ title: section.split("\n", 1)[0]!, body: section }));
const rowsOf = (body: string) => body.split("\n").filter((line) => line.startsWith("| ") && !line.startsWith("| ---")).slice(1).map((line) => line.split(" | "));
const namesIn = (cell: string) => [...cell.matchAll(/`([^`]+)`/g)].flatMap((match) => match[1]!.match(/[A-Z][A-Za-z]*(?:\.[A-Z][A-Za-z]*)?/g) ?? []);

describe.each(Object.entries(PAGES))("the choosing guide (%s)", (_locale, file) => {
  const text = readFileSync(join(DOCS_DIR, file), "utf-8");
  const [need, missing] = sections(text);

  it("names only parts that INVENTORY holds in the part column of the need table", () => {
    const rows = rowsOf(need!.body);
    expect(rows.length).toBeGreaterThan(20);
    for (const row of rows) {
      for (const name of namesIn(row[1]!)) expect(KNOWN.has(name), `${name} is not in INVENTORY`).toBe(true);
    }
  });

  it("places every component of every layer in backticks somewhere on the page", () => {
    const ticked = new Set(namesIn(text.split("\n").filter((line) => line.includes("`")).join("\n")));
    expect(PARTS.filter((name) => !ticked.has(name))).toEqual([]);
  });

  it("lists as missing only names INVENTORY does not hold", () => {
    const rows = rowsOf(missing!.body);
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(KNOWN.has(row[0]!.trim()), `${row[0]} is in INVENTORY now`).toBe(false);
  });
});
