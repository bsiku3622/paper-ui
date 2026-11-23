import { readFileSync } from "node:fs";
import { join } from "node:path";

import { parseDoc } from "../parse";
import { DOC_GROUPS, docFile } from "../../site/site-core";
import { PLAYGROUND_NAV } from "../../site/site-map";
import { PRIMITIVE_ORDERS } from "@studio-baeks/paper-ui";

import type { GeneratedBlock } from "./markers";
import { DOCS_DIR } from "./paths";

const MAP_LABEL: Record<string, string> = { "get-started/philosophy": "원칙", "get-started/install": "설치" };

const DOC_PATHS = new Set(DOC_GROUPS.flatMap((group) => group.docs.map((doc) => docFile(group.id, doc).replace(/\.md$/, ""))));
for (const path of Object.keys(MAP_LABEL)) {
  if (!DOC_PATHS.has(path)) throw new Error(`MAP_LABEL names ${path}, which is not a doc in DOC_GROUPS`);
}

const titleOf = (group: string, doc: string): string => {
  const label = MAP_LABEL[docFile(group, doc).replace(/\.md$/, "")];
  return label ?? parseDoc(readFileSync(join(DOCS_DIR, docFile(group, doc)), "utf-8")).title;
};

const link = (group: string, doc: string) => `[${titleOf(group, doc)}](${docFile(group, doc)})`;

const primitiveDocs = (): string => {
  const group = DOC_GROUPS.find((entry) => entry.id === "primitives")!;
  const docs = group.docs.filter((doc) => doc !== "README");
  const first = new Set(PRIMITIVE_ORDERS.first.map((name) => name.toLowerCase()));
  const parts = docs.map((doc, index) => {
    const prefix = index === 0 ? "1차 " : docs[index - 1] && first.has(docs[index - 1]!) && !first.has(doc) ? "2차 " : "";
    return `${prefix}${link(group.id, doc)}`;
  });
  return [link("primitives", "README"), ...parts].join(" · ");
};

const playground = () => {
  const href = (slug: string | undefined) => `/playground/${slug}`;
  const groups = PLAYGROUND_NAV.map((group) => `[${group.label}](${href(group.sections[0]!.items[0]!.slug)})`);
  return `[Overview](/playground) · ${groups.join(" · ")}`;
};

export const DOCS_MAP_BLOCK: GeneratedBlock = {
  id: "docs-map",
  files: ["docs/README.md"],
  render: () => {
    const lines = DOC_GROUPS.filter((group) => group.id !== "").map((group) => {
      if (group.id === "primitives") return `- **${group.ko}** — ${primitiveDocs()}`;
      return `- **${group.ko}** — ${group.docs.map((doc) => link(group.id, doc)).join(" · ")}`;
    });
    return [...lines, `- **Playground** — ${playground()}`].join("\n");
  },
};
