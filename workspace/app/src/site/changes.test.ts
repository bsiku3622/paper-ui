import { describe, expect, it } from "vitest";
import { DOCS } from "virtual:paper-docs";

import { CHANGES, changeStatus } from "./changes";
import { FOUNDATIONS, PLAYGROUND_NAV } from "./site-map";

const known = new Set([
  "/playground",
  ...PLAYGROUND_NAV.flatMap((group) => group.sections.flatMap((section) => section.items.map(({ slug }) => `/playground/${slug}`))),
  ...DOCS.map(({ slug }) => (slug ? `/docs/${slug}` : "/docs")),
  ...FOUNDATIONS.map(({ id }) => `/playground/foundations/${id}`),
]);

describe("changes.json", () => {
  it("names only routes the site map knows, with a valid status and at least one file each", () => {
    for (const [route, entry] of Object.entries(CHANGES.routes)) {
      expect(known.has(route), route).toBe(true);
      expect(["new", "mod"], route).toContain(entry.status);
      expect(entry.files.length, route).toBeGreaterThan(0);
    }
  });

  it("has a checkpoint, and every file path is repo-relative", () => {
    expect(CHANGES.checkpoint.ref).not.toBe("");
    expect(CHANGES.checkpoint.commit).toMatch(/^[0-9a-f]{7,}$/);
    const files = [...CHANGES.shared, ...Object.values(CHANGES.routes).flatMap(({ files }) => files)];
    for (const file of files) expect(file.startsWith("/") || file.includes("..")).toBe(false);
  });

  it("looks a route up with or without a trailing slash and returns nothing for an unknown one", () => {
    const [route, entry] = Object.entries(CHANGES.routes)[0] ?? ["/playground/button", { status: "mod" as const, files: ["x"] }];
    const data = { ...CHANGES, routes: { ...CHANGES.routes, [route]: entry } };
    expect(changeStatus(`${route}/`, data)).toBe(entry.status);
    expect(changeStatus("/playground/no-such-page", data)).toBeUndefined();
  });
});
