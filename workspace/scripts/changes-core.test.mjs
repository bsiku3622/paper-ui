import assert from "node:assert/strict";
import { test } from "node:test";

import { buildRoutes, changedExports, changedLines, computeChanges, exportBlocks } from "./changes-core.mjs";

const site = {
  docGroups: [
    { id: "", docs: ["README"] },
    { id: "atoms", docs: ["README"] },
    { id: "components", docs: ["README", "table"] },
    { id: "primitives", docs: ["README", "paint"] },
  ],
  foundations: [{ id: "color", label: "Color" }, { id: "motion", label: "Motion" }],
  playgroundNav: [
    { id: "foundations", sections: [{ items: [{ name: "Color", slug: "foundations/color" }, { name: "Motion", slug: "foundations/motion" }] }] },
    { id: "primitives", sections: [{ items: [{ name: "Surface", slug: "surface" }, { name: "Paint", slug: "paint" }] }] },
    { id: "atoms", sections: [{ items: [{ name: "Button", slug: "button" }, { name: "IconButton", slug: "icon-button" }] }] },
    { id: "components", sections: [{ items: [{ name: "Table", slug: "table" }, { name: "Sidebar", slug: "sidebar" }] }] },
  ],
  inventory: { primitives: { Paint: { components: ["Surface", "Paint"] } } },
};
const routes = buildRoutes(site);
const P = "workspace/packages/paper-ui/src/";
const E = "workspace/app/src/playground/registry/entries/";
const tagFiles = new Set([
  "docs/README.md", "docs/atoms/README.md", "docs/components/table.md", "docs/primitives/paint.md",
  `${E}surface.tsx`, `${E}paint.tsx`, `${E}button.tsx`, `${E}icon-button.tsx`, `${E}table.tsx`, `${E}sidebar.tsx`,
  "workspace/app/src/playground/foundations/ColorPage.tsx", "workspace/app/src/playground/Overview.tsx",
]);
const run = (paths, extra = {}) => computeChanges({ routes, changed: paths.map((path) => ({ path })), tagFiles, ...extra });

test("an unchanged tree has no entries", () => {
  assert.deepEqual(run([]), { routes: {}, shared: [] });
});

test("a route whose registry entry did not exist at the checkpoint is new", () => {
  const added = [`${E}molecule.tsx`];
  const withMolecule = buildRoutes({ ...site, playgroundNav: [...site.playgroundNav, { id: "components", sections: [{ items: [{ name: "Molecule", slug: "molecule" }] }] }] });
  const result = computeChanges({ routes: withMolecule, changed: added.map((path) => ({ path })), tagFiles });
  assert.equal(result.routes["/playground/molecule"].status, "new");
  assert.deepEqual(result.shared, []);
});

test("a docs route is new when its markdown file is new, and mod when either language changed", () => {
  const withPage = buildRoutes({ ...site, docGroups: [...site.docGroups, { id: "molecules", docs: ["README"] }] });
  const fresh = computeChanges({ routes: withPage, changed: [{ path: "docs/molecules/README.md" }, { path: "docs/en/molecules/README.md" }], tagFiles });
  assert.equal(fresh.routes["/docs/molecules"].status, "new");
  assert.equal(run(["docs/en/components/table.md"]).routes["/docs/components"], undefined);
  assert.deepEqual(run(["docs/en/components/table.md"]).routes["/docs/components/table"], { status: "mod", files: ["docs/en/components/table.md"] });
  assert.equal(run(["docs/README.md"]).routes["/docs"].status, "mod");
});

test("a component owns its registry entry, its package files and its own docs page, but not its tests", () => {
  const files = [`${E}table.tsx`, `${P}components/Table.tsx`, `${P}components/Table.css.ts`, `${P}components/Table.test.tsx`, "docs/components/table.md", "docs/en/components/table.md"];
  const result = run(files);
  assert.deepEqual(result.routes["/playground/table"], { status: "mod", files: files.filter((file) => !file.includes(".test.")).sort() });
  assert.deepEqual(result.shared, [`${P}components/Table.test.tsx`]);
});

test("a hook named useN belongs to N and a lower-case file name matches N too", () => {
  assert.equal(run([`${P}primitives/press/useSurface.ts`]).routes["/playground/surface"].status, "mod");
  assert.equal(run([`${P}primitives/composition.ts`]).shared.length, 1);
});

test("an Atom shares its docs page with the others and is touched only when the change names it", () => {
  const text = (path) => (path === "docs/atoms/README.md" ? "| Button | 5 sizes |" : "");
  const result = run(["docs/atoms/README.md"], { docText: text });
  assert.deepEqual(Object.keys(result.routes).sort(), ["/docs/atoms", "/playground/button"]);
  assert.equal(run(["docs/atoms/README.md"], { docText: () => "IconButton" }).routes["/playground/button"], undefined);
  assert.equal(run(["docs/atoms/README.md"], { docText: () => "IconButton" }).routes["/playground/icon-button"].status, "mod");
});

test("a primitive owns its group's page when the change names it", () => {
  const result = run(["docs/primitives/paint.md"], { docText: () => "the Surface fill" });
  assert.deepEqual(Object.keys(result.routes).sort(), ["/docs/primitives/paint", "/playground/surface"]);
});

test("a shared style file marks the route whose name starts the changed export, longest name first", () => {
  const touched = { exportsTouched: () => ["tableRowPaint", "iconButtonPaint", "tablet", "sidebarPaint"] };
  const result = run([`${P}primitives/paint/recipes.css.ts`], touched);
  assert.deepEqual(Object.keys(result.routes).sort(), ["/playground/icon-button", "/playground/sidebar", "/playground/table"]);
  assert.deepEqual(result.shared, []);
});

test("a shared file with no matching export, or with an unrelated one, is shared", () => {
  assert.deepEqual(run([`${P}styles/theme.css.ts`], { exportsTouched: () => ["themeClass"] }).shared, [`${P}styles/theme.css.ts`]);
  assert.deepEqual(run(["workspace/package.json"]).shared, ["workspace/package.json"]);
});

test("foundations pages own their page file and token sources", () => {
  const result = run(["workspace/app/src/playground/foundations/ColorPage.tsx", `${P}tokens/color-ladder.ts`, `${P}tokens/palette.ts`, `${P}tokens/motion.ts`, `${P}tokens/color.test.ts`, "workspace/app/src/playground/foundations/kit.tsx"]);
  assert.deepEqual(result.routes["/playground/foundations/color"].files, ["workspace/app/src/playground/foundations/ColorPage.tsx", `${P}tokens/color-ladder.ts`, `${P}tokens/palette.ts`]);
  assert.deepEqual(result.routes["/playground/foundations/motion"].files, [`${P}tokens/motion.ts`]);
  assert.deepEqual(result.shared, ["workspace/app/src/playground/foundations/kit.tsx", `${P}tokens/color.test.ts`]);
});

test("the Overview owns Overview, Boards and their stylesheets", () => {
  assert.equal(run(["workspace/app/src/playground/Boards.tsx"]).routes["/playground"].status, "mod");
});

test("a renamed file reads as a deletion and an addition", () => {
  const result = run([`${E}icon-button.tsx`, `${E}icon-btn.tsx`]);
  assert.deepEqual(Object.keys(result.routes), ["/playground/icon-button"]);
  assert.deepEqual(result.shared, [`${E}icon-btn.tsx`]);
});

test("a route that no longer exists leaves its files shared", () => {
  const pruned = buildRoutes({ ...site, playgroundNav: site.playgroundNav.map((group) => ({ ...group, sections: group.sections.map((section) => ({ items: section.items.filter((item) => item.slug !== "sidebar") })) })) });
  const result = computeChanges({ routes: pruned, changed: [{ path: `${E}sidebar.tsx` }], tagFiles });
  assert.deepEqual(result, { routes: {}, shared: [`${E}sidebar.tsx`] });
});

test("exportBlocks reads top-level exported declarations and changedExports compares their text", () => {
  const before = "import x from 'y';\nexport const tableRow = style({\n  a: 1,\n});\n\nconst helper = 1;\nexport const tableCell = style({ b: 1 });\n";
  const after = "import x from 'y';\nexport const tableRow = style({\n  a: 2,\n});\n\nconst helper = 2;\nexport const tableCell = style({ b: 1 });\nexport const tableNew = 3;\n";
  assert.deepEqual([...exportBlocks(before).keys()], ["tableRow", "tableCell"]);
  assert.deepEqual(changedExports(before, after), ["tableNew", "tableRow"]);
  assert.deepEqual(changedExports(after, ""), ["tableCell", "tableNew", "tableRow"]);
});

test("changedLines lists lines that exist on one side only", () => {
  assert.equal(changedLines("a\nb\nc", "a\nc\nd"), "b\nd");
});
