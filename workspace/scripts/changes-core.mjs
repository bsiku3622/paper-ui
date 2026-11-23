export const PACKAGE_SRC = "workspace/packages/paper-ui/src/";
export const FOUNDATION_PAGES = "workspace/app/src/playground/foundations/";
export const REGISTRY_ENTRIES = "workspace/app/src/playground/registry/entries/";
export const PLAYGROUND_DIR = "workspace/app/src/playground/";
export const CHANGES_FILE = "workspace/app/src/site/changes.json";

const TOKEN_SOURCES = "workspace/packages/paper-ui/src/tokens/";
// A new foundation token file must be listed here or its page is not marked.
const FOUNDATION_TOKENS = { color: ["palette", "colors"], shape: ["control-", "line-recipes"], layout: ["elevation-recipes"] };

const TEST_FILE = /\.test\.[cm]?[jt]sx?$/;
const lowerFirst = (name) => name.charAt(0).toLowerCase() + name.slice(1);
const baseOf = (path) => path.slice(path.lastIndexOf("/") + 1).replace(/\.css\.ts$|\.[cm]?[jt]sx?$/, "");
const slugOf = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

export const docRoute = (slug) => (slug ? `/docs/${slug}` : "/docs");

export const buildRoutes = ({ docGroups, foundations, playgroundNav, inventory }) => {
  const routes = [];
  const docSlugs = new Map();
  for (const group of docGroups) {
    for (const doc of group.docs) {
      const file = `${group.id ? `${group.id}/` : ""}${doc}.md`;
      const slug = doc === "README" ? group.id : group.id ? `${group.id}/${doc}` : doc;
      docSlugs.set(slug, file);
      routes.push({ route: docRoute(slug), kind: "docs", exact: [`docs/${file}`, `docs/en/${file}`], created: `docs/${file}` });
    }
  }
  const primitiveGroupOf = new Map();
  for (const [group, { components }] of Object.entries(inventory.primitives)) for (const name of components) primitiveGroupOf.set(name, group);

  routes.push({
    route: "/playground",
    kind: "overview",
    exact: ["Overview.tsx", "Boards.tsx", "boards.css.ts"].map((file) => `${PLAYGROUND_DIR}${file}`),
    created: `${PLAYGROUND_DIR}Overview.tsx`,
  });
  for (const { id, label } of foundations) {
    routes.push({
      route: `/playground/foundations/${id}`,
      kind: "foundation",
      id,
      exact: [],
      created: `${FOUNDATION_PAGES}${label}Page.tsx`,
    });
  }
  for (const group of playgroundNav) {
    if (group.id === "foundations") continue;
    for (const section of group.sections) {
      for (const { name, slug } of section.items) {
        const entry = `${REGISTRY_ENTRIES}${slug}.tsx`;
        const exact = [entry];
        const mentionOnly = [];
        const own = docSlugs.get(`${group.id}/${slug}`);
        if (group.id === "components" && own) exact.push(`docs/${own}`, `docs/en/${own}`);
        else if (group.id === "atoms") mentionOnly.push("docs/atoms/README.md", "docs/en/atoms/README.md");
        else if (group.id === "primitives" && primitiveGroupOf.has(name)) {
          const page = `${primitiveGroupOf.get(name).toLowerCase()}.md`;
          mentionOnly.push(`docs/primitives/${page}`, `docs/en/primitives/${page}`);
        }
        routes.push({ route: `/playground/${slug}`, kind: "playground", name, exact, mentionOnly, created: entry });
      }
    }
  }
  return routes;
};

const DECLARATION = /^(export\s+(?:default\s+)?)?(?:declare\s+)?(?:async\s+)?(?:const|let|var|function\*?|class|abstract\s+class|type|interface|enum)\s+([A-Za-z_$][\w$]*)/;

export const exportBlocks = (text) => {
  const blocks = new Map();
  let name = null;
  let lines = [];
  const close = () => {
    if (name !== null) {
      while (lines.length > 0 && /^\s*(?:$|\/\/|\/\*|\*)/.test(lines.at(-1))) lines.pop();
      blocks.set(name, lines.join("\n"));
    }
  };
  for (const line of text.split("\n")) {
    const found = DECLARATION.exec(line);
    if (found) {
      close();
      name = found[1] ? found[2] : null;
      lines = [line];
    } else lines.push(line);
  }
  close();
  return blocks;
};

export const changedExports = (before, after) => {
  const old = exportBlocks(before ?? "");
  const now = exportBlocks(after ?? "");
  return [...new Set([...old.keys(), ...now.keys()])].filter((name) => old.get(name) !== now.get(name)).sort();
};

const prefixMatches = (declared, name) => {
  const prefix = lowerFirst(name);
  return declared.startsWith(prefix) && !/[a-z0-9]/.test(declared.charAt(prefix.length));
};

const ownsByName = (route, path) => {
  if (!path.startsWith(PACKAGE_SRC) || TEST_FILE.test(path)) return false;
  const base = baseOf(path);
  return base === route.name || base === lowerFirst(route.name) || base === `use${route.name}`;
};

const ownsFoundation = (route, path) => {
  const base = baseOf(path).toLowerCase();
  if (path.startsWith(FOUNDATION_PAGES)) return !TEST_FILE.test(path) && (base.startsWith(route.id) || path === route.created);
  if (!path.startsWith(TOKEN_SOURCES) || path.slice(TOKEN_SOURCES.length).includes("/") || TEST_FILE.test(path)) return false;
  return base === route.id || base.startsWith(`${route.id}-`) || (FOUNDATION_TOKENS[route.id] ?? []).some((stem) => base === stem || (stem.endsWith("-") && base.startsWith(stem)));
};

const bump = (entries, route, path) => {
  const entry = entries.get(route.route) ?? { files: new Set() };
  entry.files.add(path);
  entries.set(route.route, entry);
};

export const computeChanges = ({ routes, changed, tagFiles, exportsTouched = () => [], docText = () => "" }) => {
  const entries = new Map();
  const shared = [];
  const named = routes.filter((route) => route.kind === "playground");
  for (const { path } of changed) {
    const owners = new Set();
    for (const route of routes) {
      if (route.exact.includes(path)) owners.add(route);
      else if (route.kind === "playground" && ownsByName(route, path)) owners.add(route);
      else if (route.kind === "foundation" && ownsFoundation(route, path)) owners.add(route);
      else if (route.mentionOnly?.includes(path)) {
        const text = docText(path);
        if (new RegExp(`\\b${route.name}\\b`).test(text)) owners.add(route);
      }
    }
    if (owners.size === 0 && path.startsWith(PACKAGE_SRC) && !TEST_FILE.test(path) && /\.[jt]sx?$/.test(path)) {
      for (const declared of exportsTouched(path)) {
        const matching = named.filter((route) => prefixMatches(declared, route.name));
        const longest = Math.max(0, ...matching.map((route) => route.name.length));
        for (const route of matching) if (route.name.length === longest) owners.add(route);
      }
    }
    if (owners.size === 0) shared.push(path);
    for (const route of owners) bump(entries, route, path);
  }
  const result = {};
  for (const route of [...routes].sort((a, b) => (a.route < b.route ? -1 : 1))) {
    const entry = entries.get(route.route);
    if (!entry) continue;
    result[route.route] = { status: tagFiles.has(route.created) ? "mod" : "new", files: [...entry.files].sort() };
  }
  return { routes: result, shared: shared.sort() };
};

export const changedLines = (before, after) => {
  const old = new Set((before ?? "").split("\n"));
  const now = new Set((after ?? "").split("\n"));
  return [...old.keys()].filter((line) => !now.has(line)).concat([...now.keys()].filter((line) => !old.has(line))).join("\n");
};
