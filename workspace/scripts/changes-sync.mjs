import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import module from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { readSiteSources } from "./changes-sync.hooks.mjs";
import { CHANGES_FILE, buildRoutes, changedExports, changedLines, computeChanges } from "./changes-core.mjs";

export const CHECKPOINT = "checkpoint/2026-11-24";

if (typeof module.registerHooks !== "function" || !process.features.typescript) {
  console.error("changes:sync needs Node 22.18 or newer (module.registerHooks and type stripping).");
  process.exit(1);
}

const workspace = fileURLToPath(new URL("../", import.meta.url));

const git = (root, ...args) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });

const loadSite = async () => {
  readSiteSources();
  const [{ INVENTORY }, { DOC_GROUPS, FOUNDATIONS, PLAYGROUND_NAV }] = await Promise.all([
    import(pathToFileURL(join(workspace, "packages/paper-ui/src/inventory.ts")).href),
    import(pathToFileURL(join(workspace, "app/src/site/site-map.ts")).href),
  ]);
  return { docGroups: DOC_GROUPS, foundations: FOUNDATIONS, playgroundNav: PLAYGROUND_NAV, inventory: INVENTORY };
};

export const readChanged = (root, tag) => {
  const found = new Map();
  for (const line of git(root, "diff", "--name-status", "--no-renames", tag).split("\n")) {
    if (!line) continue;
    const [status, path] = line.split("\t");
    found.set(path, status);
  }
  for (const line of git(root, "status", "--porcelain", "-uall", "--no-renames").split("\n")) {
    if (line.startsWith("??")) found.set(line.slice(3), "A");
  }
  found.delete(CHANGES_FILE);
  return [...found].map(([path, status]) => ({ path, status })).sort((a, b) => (a.path < b.path ? -1 : 1));
};

const main = async () => {
  const root = git(workspace, "rev-parse", "--show-toplevel").trim();
  const tag = process.argv[2] ?? CHECKPOINT;
  const commit = git(root, "rev-parse", "--short", `${tag}^{commit}`).trim();
  const tagFiles = new Set(git(root, "ls-tree", "-r", "--name-only", tag).split("\n").filter(Boolean));
  const changed = readChanged(root, tag);
  const before = (path) => (tagFiles.has(path) ? git(root, "show", `${tag}:${path}`) : "");
  const now = (path) => (existsSync(join(root, path)) ? readFileSync(join(root, path), "utf8") : "");
  const routes = buildRoutes(await loadSite());
  const { routes: result, shared } = computeChanges({
    routes,
    changed,
    tagFiles,
    exportsTouched: (path) => changedExports(before(path), now(path)),
    docText: (path) => changedLines(before(path), now(path)),
  });
  const commits = git(root, "log", "--format=%h%x09%s", `${tag}..HEAD`).split("\n").filter(Boolean).map((line) => {
    const [hash, ...subject] = line.split("\t");
    return { hash, subject: subject.join("\t") };
  });
  const data = { checkpoint: { ref: tag, commit }, routes: result, shared, commits };
  writeFileSync(join(root, CHANGES_FILE), `${JSON.stringify(data, null, 2)}\n`);
  const counts = Object.values(result).reduce((sum, { status }) => ({ ...sum, [status]: sum[status] + 1 }), { new: 0, mod: 0 });
  console.log(`changes: ${counts.new} new, ${counts.mod} mod, ${shared.length} shared, ${commits.length} commits since ${tag} (${commit})`);
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
