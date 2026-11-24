import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { INVENTORY } from "../inventory";

const molecules = dirname(fileURLToPath(import.meta.url));
const src = dirname(molecules);

const ALLOWED_FOLDERS = ["tokens", "internal", "primitives", "atoms"];
const TOKEN_FILES = ["tokens/index", "tokens/layers.css"];

const EXTRA_EDGES: Record<string, readonly string[]> = {
  ConfirmDialog: ["components/Dialog", "molecules/Notice"],
};

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });

const isSource = (path: string) => /\.(ts|tsx)$/.test(path) && !/\.test\.(ts|tsx)$/.test(path);
const sources = (dir: string) => walk(dir).filter(isSource);

const STATEMENT = /^(?:import|export)\s+(?:[^;'"]*?\s*from\s*)?["']([^"']+)["']/gm;
const importsOf = (path: string): string[] => [...readFileSync(path, "utf8").matchAll(STATEMENT)].map(([, from]) => from!).filter((from) => from.startsWith("."));
const targetOf = (file: string, from: string): string => relative(src, resolve(dirname(file), from)).split(sep).join("/");

const partOf = (file: string) => relative(molecules, file).replace(/\.(css\.)?tsx?$/, "").split(sep)[0]!;

describe("the Molecule layer's inventory", () => {
  it("[molecules.layer.inventory] has a harness case for every listed molecule, named as the inventory names it", () => {
    const cases = join(src, "..", "..", "..", "fixtures", "harness", "src", "cases", "molecules");
    const named = readdirSync(cases).map((file) => /name: "([^"]+)"/.exec(readFileSync(join(cases, file), "utf8"))?.[1]);
    expect(named.sort()).toEqual([...INVENTORY.molecules].sort());
  });
});

describe("the Molecule layer's imports", () => {
  it("[molecules.layer.imports] reach only tokens, internal, primitives, atoms and their own folder, but for the edges the docs name", () => {
    const files = sources(molecules);
    expect(files.length).toBeGreaterThan(0);
    const violations = files.flatMap((file) =>
      importsOf(file).flatMap((from) => {
        const target = targetOf(file, from);
        const folder = target.split("/")[0]!;
        const part = partOf(file);
        if (folder === "molecules") return target.startsWith(`molecules/${part}`) || EXTRA_EDGES[part]?.includes(target) ? [] : [`${relative(src, file)} -> ${target}`];
        if (folder === "tokens") return TOKEN_FILES.includes(target) || target === "tokens" ? [] : [`${relative(src, file)} -> ${target}`];
        if (ALLOWED_FOLDERS.includes(folder)) return [];
        return EXTRA_EDGES[part]?.includes(target) ? [] : [`${relative(src, file)} -> ${target}`];
      }),
    );
    expect(violations).toEqual([]);
  });

  it("[molecules.layer.imports] have no dynamic import or require, which the static scan could not see", () => {
    const offenders = sources(molecules).filter((file) => /\bimport\s*\(|\brequire\s*\(/.test(readFileSync(file, "utf8")));
    expect(offenders.map((file) => relative(src, file))).toEqual([]);
  });

  it("[molecules.layer.imports] are never imported by an Atom or a Primitive", () => {
    const lower = [...sources(join(src, "atoms")), ...sources(join(src, "primitives"))];
    expect(lower.length).toBeGreaterThan(0);
    const violations = lower.flatMap((file) => importsOf(file).filter((from) => targetOf(file, from).startsWith("molecules")).map((from) => `${relative(src, file)} -> ${from}`));
    expect(violations).toEqual([]);
  });
});
