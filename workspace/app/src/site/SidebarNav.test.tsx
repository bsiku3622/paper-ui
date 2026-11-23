import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SiteLocaleProvider, useSiteLocale } from "./locale";
import { SidebarNav, changedIn, type SidebarGroup } from "./SidebarNav";

const GROUPS: SidebarGroup[] = [
  { label: "Atoms", blocks: [{ links: [{ label: "Button", to: "/playground/button", status: "mod" }, { label: "Badge", to: "/playground/badge", status: "new" }, { label: "Link", to: "/playground/link" }] }] },
  { label: "Primitives", blocks: [{ links: [{ label: "Box", to: "/playground/box" }] }] },
];

const stored = new Map<string, string>();
beforeEach(() => {
  stored.clear();
  vi.stubGlobal("localStorage", { getItem: (key: string) => stored.get(key) ?? null, setItem: (key: string, value: string) => void stored.set(key, value) });
});

const mount = (folded: string[]) => {
  stored.set("paper-site:sidebar-folded", JSON.stringify({ test: folded }));
  render(<SiteLocaleProvider initial="ko"><MemoryRouter initialEntries={["/elsewhere"]}><SidebarNav id="test" label="Test" groups={GROUPS} open onOpenChange={() => {}} /></MemoryRouter></SiteLocaleProvider>);
};

describe("SidebarNav changed rows", () => {
  it("counts the changed links of a group across its blocks", () => {
    expect(changedIn(GROUPS[0]!)).toBe(2);
    expect(changedIn(GROUPS[1]!)).toBe(0);
  });

  it("shows a count with a spoken form beside a folded group that holds changed rows", () => {
    mount(["Atoms"]);
    expect(screen.getByText("(바뀐 쪽 2개)", { exact: false })).toBeTruthy();
    expect(screen.queryAllByText("2").length).toBe(1);
  });

  it("shows no count on a visible group or a folded group without changes", () => {
    mount(["Primitives"]);
    expect(screen.queryByText("(바뀐 쪽", { exact: false })).toBeNull();
  });
});

const Flip = () => <button onClick={useSiteLocale().setLocale.bind(null, "en")}>flip</button>;

describe("SidebarNav fold state", () => {
  const NAMED: Record<"ko" | "en", SidebarGroup[]> = {
    ko: [{ id: "atoms", label: "아톰", blocks: [{ links: [{ label: "Button", to: "/playground/button" }] }] }],
    en: [{ id: "atoms", label: "Atoms", blocks: [{ links: [{ label: "Button", to: "/playground/button" }] }] }],
  };
  const Nav = () => <SidebarNav id="docs" label="Docs" groups={NAMED[useSiteLocale().locale]} open onOpenChange={() => {}} />;

  it("keeps a folded group folded and its storage key the same when the language switches", () => {
    stored.set("paper-site:sidebar-folded", JSON.stringify({ docs: ["atoms"] }));
    render(<SiteLocaleProvider initial="ko"><MemoryRouter initialEntries={["/elsewhere"]}><Flip /><Nav /></MemoryRouter></SiteLocaleProvider>);
    const folded = () => screen.getByRole("button", { name: /Atoms|아톰/ }).getAttribute("aria-expanded");
    expect(folded()).toBe("false");
    fireEvent.click(screen.getByText("flip"));
    expect(folded()).toBe("false");
    fireEvent.click(screen.getByRole("button", { name: /Atoms/ }));
    expect(JSON.parse(stored.get("paper-site:sidebar-folded")!)).toEqual({ docs: [] });
  });
});
