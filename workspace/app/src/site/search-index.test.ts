import { describe, expect, it } from "vitest";

import { DOCS } from "virtual:paper-docs";

import { GROUPS, rolesOf } from "../playground/foundations/color-roles";
import { DOC_GROUPS, PLAYGROUND_NAV } from "./site-map";
import { ALIASES, buildIndex, matchRanges, search } from "./search-index";

const INDEX = buildIndex();
const NAMES = PLAYGROUND_NAV.flatMap((group) => group.sections.flatMap((section) => section.items.map((item) => item.name)));

describe("[app.shell.search] the search index", () => {
  it("finds every Playground item by its exact name, first", () => {
    for (const name of NAMES) {
      const found = search(INDEX, name, "en");
      expect(found[0]?.title.en, name).toBe(name);
      expect(found[0]?.kind, name).toBe("playground");
    }
  });

  it("finds every docs page by its exact title in both languages", () => {
    const pages = DOC_GROUPS.flatMap((group) => DOCS.filter((doc) => doc.group === group.id));
    expect(pages.length).toBeGreaterThan(20);
    for (const doc of pages) {
      const ko = search(INDEX, doc.title, "ko");
      expect(ko.some((entry) => entry.kind === "docs" && entry.title.ko === doc.title), doc.slug).toBe(true);
      const title = doc.titleEn ?? doc.title;
      const en = search(INDEX, title, "en");
      expect(en.some((entry) => entry.kind === "docs" && entry.title.en === title), doc.slug).toBe(true);
    }
  });

  it("lists every Color role with an anchor", () => {
    const roles = INDEX.filter((entry) => entry.kind === "role");
    expect(roles.map((entry) => entry.title.en)).toEqual(GROUPS.flatMap((group) => rolesOf(group.branches)));
    for (const entry of roles) expect(entry.to).toMatch(/^\/playground\/foundations\/color#role-[a-zA-Z.]+$/);
  });

  it("points every alias at a name the Playground has", () => {
    for (const [alias, targets] of Object.entries(ALIASES)) {
      expect(targets.length, alias).toBeGreaterThan(0);
      for (const target of targets) expect(NAMES, `${alias} -> ${target}`).toContain(target);
    }
  });

  it("finds a component by an alias in either language", () => {
    expect(search(INDEX, "modal", "en")[0]?.title.en).toBe("Dialog");
    expect(search(INDEX, "upload", "en").slice(0, 2).map((entry) => entry.title.en).sort()).toEqual(["FileDrop", "FileTrigger"]);
    expect(search(INDEX, "토글", "ko")[0]?.title.en).toBe("Switch");
    expect(search(INDEX, "segment", "en")[0]?.title.en).toBe("SegmentControl");
    expect(search(INDEX, "tabs", "en").map((entry) => entry.title.en)).toContain("SegmentControl");
  });

  it("puts the Molecules and Components first for their aliases", () => {
    const first = (query: string, locale: "en" | "ko") => search(INDEX, query, locale)[0]?.title.en;
    expect(first("tabs", "en")).toBe("Tabs");
    expect(first("탭", "ko")).toBe("Tabs");
    expect(first("snackbar", "en")).toBe("Toast");
    expect(first("pagination", "en")).toBe("Pager");
    expect(first("아바타", "ko")).toBe("Avatar");
    expect(first("도구 막대", "ko")).toBe("Toolbar");
    expect(first("dl", "en")).toBe("DescriptionList");
    expect(first("toast", "en")).toBe("Toast");
    expect(first("notice", "en")).toBe("Notice");
    expect(first("empty", "en")).toBe("EmptyState");
    expect(first("stat", "en")).toBe("Stat");
    expect(first("setting", "en")).toBe("SettingRow");
  });

  it("ranks an exact name over a prefix, a word start and a subsequence", () => {
    const found = search(INDEX, "select", "en").map((entry) => entry.title.en);
    expect(found[0]).toBe("Select");
    expect(found.indexOf("Select")).toBeLessThan(found.indexOf("SelectableGroup"));
    expect(search(INDEX, "swtch", "en").map((entry) => entry.title.en)).toContain("Switch");
  });

  it("ignores case and surrounding space, and lists nothing for an empty query", () => {
    expect(search(INDEX, "  BUTTON ", "en")[0]?.title.en).toBe("Button");
    expect(search(INDEX, "   ", "en")).toEqual([]);
  });

  it("lists a border role for \"bord\"", () => {
    expect(search(INDEX, "bord", "en").some((entry) => entry.kind === "role" && entry.title.en === "border.base")).toBe(true);
  });

  it("does not match a letter sequence scattered over a long name", () => {
    expect(search(INDEX, "bord", "en").some((entry) => entry.title.en === "interaction.bgHover.onPrimarySolid")).toBe(false);
  });

  it("searches the blurbs", () => {
    expect(search(INDEX, "modal", "en").some((entry) => entry.to === "/playground/floating")).toBe(true);
  });
});

describe("[app.shell.search] match highlight", () => {
  it("marks a prefix, a word start and a subsequence", () => {
    expect(matchRanges("Button", "but")).toEqual([[0, 3]]);
    expect(matchRanges("border.base", "base")).toEqual([[7, 11]]);
    expect(matchRanges("Switch", "swh")).toEqual([[0, 2], [5, 6]]);
    expect(matchRanges("Button", "zzz")).toEqual([]);
  });
});
