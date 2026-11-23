// @vitest-environment node
//
// The repo's docs/ held to the docs runtime: every doc parses, DOC_GROUPS and the files agree one to
// one, and every link between docs reaches an existing doc and heading. An app link (/playground/…) has to
// match the route table, which the shell owns, and a route that takes a parameter has to know the value.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import GithubSlugger from "github-slugger";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { matchRoutes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { INVENTORY } from "@studio-baeks/paper-ui";

import { DURATION, EASING, LOOP } from "@paper-ui/inspect/motion";
import { LAYOUT_SOURCE } from "@paper-ui/inspect/layout";
import { SHAPE_SOURCE } from "@paper-ui/inspect/shape";
import { TYPOGRAPHY_SOURCE } from "@paper-ui/inspect/typography";

import { collectDocs } from "../../vite/paper-docs";
import { routes } from "../routes";
import { resolveHandle } from "../site/handle";
import { DOC_GROUPS } from "../site/site-core";
import { slugOf } from "../site/site-map";
import { resolveDocHref } from "./links";
import { parseDoc } from "./parse";

const DOCS_DIR = fileURLToPath(new URL("../../../../docs", import.meta.url));
const FILES = readdirSync(DOCS_DIR, { recursive: true, encoding: "utf-8" }).filter((path) => path.endsWith(".md")).map((path) => path.split("\\").join("/")).sort();
const read = (file: string) => readFileSync(join(DOCS_DIR, file), "utf-8");
const TRANSLATED = (file: string) => file.startsWith("en/");
const ORIGINALS = FILES.filter((file) => !TRANSLATED(file));
const TRANSLATIONS = FILES.filter(TRANSLATED).map((file) => file.slice("en/".length));

type Node = { type: string; url?: string; value?: string; children?: Node[] };
const walk = (node: Node, visit: (node: Node) => void) => {
  visit(node);
  for (const child of node.children ?? []) walk(child, visit);
};
const textOf = (node: Node): string => node.value ?? node.children?.map(textOf).join("") ?? "";
const tree = (markdown: string) => unified().use(remarkParse).use(remarkGfm).parse(markdown) as unknown as Node;

const linksOf = (markdown: string): string[] => {
  const urls: string[] = [];
  walk(tree(markdown), (node) => {
    if (node.type === "link" && node.url !== undefined) urls.push(node.url);
  });
  return urls;
};

const headingIdsOf = (markdown: string): Set<string> => {
  const slugger = new GithubSlugger();
  const ids = new Set<string>();
  walk(tree(markdown), (node) => {
    if (node.type === "heading") ids.add(slugger.slug(textOf(node)));
  });
  return ids;
};

describe("linksOf", () => {
  it("reads contract definitions as markers, not links", () => {
    expect(linksOf("[contract:app.docs.sample]: #\n\nSee [the page](other.md#part) and https://example.com.\n")).toEqual(["other.md#part", "https://example.com"]);
  });

  it("ignores a link in a code span or block", () => {
    expect(linksOf("`[a](b.md)`\n\n```md\n[c](d.md)\n```\n")).toEqual([]);
  });
});

describe("docs/", () => {
  it("has files, and every one parses with a title", () => {
    expect(FILES.length).toBeGreaterThan(0);
    for (const file of FILES) expect(parseDoc(read(file)).title, file).not.toBe("");
  });

  it("is listed in DOC_GROUPS one to one, in group order, and every translation has its original", async () => {
    const docs = await collectDocs({ dir: DOCS_DIR, groups: DOC_GROUPS });
    expect(docs.map((doc) => doc.file).sort()).toEqual(ORIGINALS);
    expect(docs.filter((doc) => doc.titleEn !== undefined).map((doc) => doc.file).sort()).toEqual(TRANSLATIONS.sort());
    expect(docs.map((doc) => doc.group)).toEqual(DOC_GROUPS.flatMap((group) => group.docs.map(() => group.id)));
    expect(new Set(docs.map((doc) => doc.slug)).size).toBe(docs.length);
  });

  it.each(["originals", "translations"] as const)("links to docs and headings that exist, in the %s", async (which) => {
    const docs = await collectDocs({ dir: DOCS_DIR, groups: DOC_GROUPS });
    const english = which === "translations";
    const shown = (doc: (typeof docs)[number]) => (english && doc.titleEn !== undefined ? `en/${doc.file}` : doc.file);
    const headingIds = new Map(docs.map((doc) => [doc.slug, headingIdsOf(parseDoc(read(shown(doc))).body)]));
    const broken: string[] = [];
    for (const doc of docs.filter((one) => !english || one.titleEn !== undefined)) {
      for (const url of linksOf(parseDoc(read(shown(doc))).body)) {
        const target = resolveDocHref(doc.file, url);
        const [slug, hash] = target.kind === "anchor" ? [doc.slug, target.hash] : target.kind === "doc" ? [target.slug, target.hash] : [];
        if (slug === undefined) continue;
        const ids = headingIds.get(slug);
        if (!ids) broken.push(`${shown(doc)}: ${url} points at no doc`);
        else if (hash && !ids.has(decodeURIComponent(hash))) broken.push(`${shown(doc)}: ${url} points at no heading`);
      }
    }
    expect(broken).toEqual([]);
  }, 60_000);

  it("links to app routes that the route table has", async () => {
    const docs = await collectDocs({ dir: DOCS_DIR, groups: DOC_GROUPS });
    const broken: string[] = [];
    for (const doc of docs) {
      for (const url of linksOf(parseDoc(read(doc.file)).body)) {
        const target = resolveDocHref(doc.file, url);
        if (target.kind !== "app") continue;
        const matches = matchRoutes(routes, new URL(target.path, "http://paper.test").pathname);
        const leaf = matches?.at(-1);
        if (!matches || !leaf || leaf.route.path === "*") broken.push(`${doc.file}: ${url} matches no route`);
        else if (Object.keys(leaf.params).length > 0 && !resolveHandle(matches.map((match) => ({ handle: match.route.handle, params: match.params }))).title) broken.push(`${doc.file}: ${url} names nothing the route knows`);
      }
    }
    expect(broken).toEqual([]);
  });
});

const GENERATED = /<!-- generated:[\w.-]+ -->[\s\S]*?<!-- \/generated:[\w.-]+ -->/g;
const FENCE = /^```[\s\S]*?^```/gm;
const proseOf = (markdown: string) => parseDoc(markdown).body.replace(GENERATED, "").replace(FENCE, "");
const PROSE = ORIGINALS.map((file) => [file, proseOf(read(file))] as const);
const ALL_PROSE = FILES.map((file) => [file, proseOf(read(file))] as const);

const PACKAGE_DIR = fileURLToPath(new URL("../../../packages/paper-ui/", import.meta.url));

const sourceNumbers = (): number[] => {
  const numbers: number[] = [];
  const visit = (value: unknown): void => {
    if (typeof value === "number") numbers.push(Math.abs(value));
    else if (typeof value === "string") for (const [match] of value.matchAll(/-?\d*\.?\d+/g)) numbers.push(Number(match));
    else if (value && typeof value === "object") Object.values(value).forEach(visit);
  };
  [SHAPE_SOURCE, LAYOUT_SOURCE, TYPOGRAPHY_SOURCE, DURATION, EASING, LOOP].forEach(visit);
  return numbers;
};

describe("docs metadata", () => {
  it("the package description is the first sentence of the package README", () => {
    const readme = readFileSync(join(PACKAGE_DIR, "README.md"), "utf-8");
    const lead = readme.split(/\r?\n\r?\n/)[1]!.replace(/\s+/g, " ").trim();
    const pkg = JSON.parse(readFileSync(join(PACKAGE_DIR, "package.json"), "utf-8")) as { description: string };
    expect(pkg.description).toBe(lead);
  });

  it("the prose states no hex colour", () => {
    const hits = ALL_PROSE.flatMap(([file, text]) => [...text.matchAll(/(?<![\w/&])#(?:[0-9a-fA-F]{3}){1,2}(?![\w-])/g)].map(([hex]) => `${file}: ${hex}`));
    expect(hits).toEqual([]);
  });

  it("every unit literal the prose states (px · rem · em · ms) exists among the source values", () => {
    const known = sourceNumbers();
    const has = (value: number) => known.some((n) => Math.abs(n - value) < 1e-9);
    const hits: string[] = [];
    for (const [file, text] of PROSE) {
      for (const [literal, number, unit] of text.matchAll(/(?<![\w.])(\d+(?:\.\d+)?)(px|rem|em|ms)\b/g)) {
        const value = Number(number);
        const ok = unit === "rem" ? has(value) || has(value * 16) : has(value);
        if (!ok) hits.push(`${file}: ${literal}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it("the Atom tables follow the inventory's order", () => {
    const rowsAfter = (file: string, marker: string) => {
      const text = readFileSync(join(DOCS_DIR, file), "utf-8");
      const lines = text.slice(text.indexOf(marker)).split("\n");
      const table = lines.slice(lines.findIndex((line) => line.startsWith("|")));
      const rows = table.slice(0, table.findIndex((line) => !line.startsWith("|")));
      return rows.flatMap((line) => /^\| (\w+) \|/.exec(line)?.[1] ?? []).slice(1);
    };
    expect(rowsAfter("atoms/README.md", "[contract:atoms.contract.axes]: #")).toEqual([...INVENTORY.atoms]);
    expect(rowsAfter("atoms/states.md", "[contract:atoms.states.atom-table]: #")).toEqual([...INVENTORY.atoms]);
  });

  it("the word tone keeps one meaning: no type takes the name, in a doc's code or its text", () => {
    const hits = FILES.filter((file) => read(file).includes("type Tone ="));
    expect(hits).toEqual([]);
    const recipes = readFileSync(fileURLToPath(new URL("../../../packages/paper-ui/src/tokens/color-recipes.ts", import.meta.url)), "utf-8");
    expect(recipes).not.toContain("wash·soft는 각각");
  });

  it("the prose keeps none of the phrases the docs have already dropped", () => {
    const STALE = ["variant='quiet'", 'variant="quiet"', "raw HTML above", "Cascadia", "mono·uppercase", "10·13·17", "inputPaddingX", "#2563eb", "네 규칙"];
    const hits = PROSE.flatMap(([file, text]) => STALE.filter((phrase) => text.includes(phrase)).map((phrase) => `${file}: ${phrase}`));
    expect(hits).toEqual([]);
  });
});

describe("the Molecules docs", () => {
  const REGISTRY_ENTRIES = fileURLToPath(new URL("../playground/registry/entries", import.meta.url));
  const slug = slugOf;
  const group = DOC_GROUPS.find((entry) => entry.id === "molecules");

  it("[molecules.layer.a11y] gives every Molecule a page with an Accessibility section and at least one contract marker of its own", () => {
    expect(INVENTORY.molecules.length).toBeGreaterThan(0);
    for (const name of INVENTORY.molecules) {
      const file = `molecules/${slug(name)}.md`;
      const original = read(file);
      expect(headingIdsOf(original), `${file} has an Accessibility section`).toContain("접근성");
      expect(original, `${file} has a contract marker`).toMatch(new RegExp(`^\\[contract:molecules\\.${slug(name)}\\.[a-z0-9-]+\\]: #$`, "m"));
      expect(headingIdsOf(read(`en/${file}`)), `en/${file} has an Accessibility section`).toContain("accessibility");
    }
  });

  it("[molecules.layer.inventory] lists a docs page and a Playground entry for every Molecule, and no page without one", () => {
    expect(group?.docs.filter((doc) => doc !== "README").sort()).toEqual(INVENTORY.molecules.map(slug).sort());
    expect(readdirSync(REGISTRY_ENTRIES)).toEqual(expect.arrayContaining(INVENTORY.molecules.map((name) => `${slug(name)}.tsx`)));
  });
});
