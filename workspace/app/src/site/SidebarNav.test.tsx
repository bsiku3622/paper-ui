import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SiteLocaleProvider } from "./locale";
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
  stored.set("paper-site:sidebar-folded", JSON.stringify({ Test: folded }));
  render(<SiteLocaleProvider initial="ko"><MemoryRouter initialEntries={["/elsewhere"]}><SidebarNav label="Test" groups={GROUPS} open onOpenChange={() => {}} /></MemoryRouter></SiteLocaleProvider>);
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
