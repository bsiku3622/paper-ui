import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import type { DocEntry } from "../site/site-core";
import { SiteLocaleProvider } from "../site/locale";
import { DocPager, neighboursOf } from "./DocPager";

const DOCS: DocEntry[] = [
  { slug: "", group: "", title: "개요", titleEn: "Overview", file: "README.md" },
  { slug: "get-started/install", group: "get-started", title: "설치", titleEn: "Installation", file: "get-started/install.md" },
  { slug: "guides/forms", group: "guides", title: "폼", file: "guides/forms.md" },
];

const renderAt = (slug: string, locale: "ko" | "en") => render(<MemoryRouter><SiteLocaleProvider initial={locale}><DocPager docs={DOCS} slug={slug} /></SiteLocaleProvider></MemoryRouter>);

describe("neighboursOf", () => {
  it("gives the docs on each side in list order, and none past either end", () => {
    expect(neighboursOf(DOCS, "get-started/install")).toEqual({ previous: DOCS[0], next: DOCS[2] });
    expect(neighboursOf(DOCS, "")).toEqual({ previous: undefined, next: DOCS[1] });
    expect(neighboursOf(DOCS, "guides/forms")).toEqual({ previous: DOCS[1], next: undefined });
    expect(neighboursOf(DOCS, "missing")).toEqual({});
  });
});

describe("DocPager", () => {
  it("names each neighbour by title and group, as a link and not a button inside one", () => {
    renderAt("get-started/install", "ko");
    const nav = screen.getByRole("navigation", { name: "이전 · 다음 문서" });
    const [previous, next] = Array.from(nav.querySelectorAll("a"));
    expect(previous?.getAttribute("href")).toBe("/docs");
    expect(previous?.textContent).toContain("개요");
    expect(next?.getAttribute("href")).toBe("/docs/guides/forms");
    expect(next?.textContent).toContain("가이드");
    expect(nav.querySelectorAll("button")).toHaveLength(0);
  });

  it("reads English titles where a translation exists and the Korean title where it does not", () => {
    renderAt("get-started/install", "en");
    const nav = screen.getByRole("navigation", { name: "Previous and next page" });
    expect(nav.textContent).toContain("Overview");
    expect(nav.textContent).toContain("폼");
  });

  it("shows one link at the first and the last doc", () => {
    const first = renderAt("", "ko");
    expect(first.container.querySelectorAll("a")).toHaveLength(1);
    first.unmount();
    const last = renderAt("guides/forms", "ko");
    expect(last.container.querySelectorAll("a")).toHaveLength(1);
  });
});
