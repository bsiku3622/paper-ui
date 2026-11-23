import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { Button } from "../atoms/Button";
import { resolveText } from "../resolvers";
import { PageHeader, type PageHeaderProps } from "./PageHeader";
import { pageHeaderActions, pageHeaderMain } from "./PageHeader.css";

afterEach(cleanup);

const rendered = (props: Partial<PageHeaderProps> = {}) => {
  render(<PageHeader title="Archive" data-testid="header" {...props} />);
  return screen.getByTestId("header");
};

const FULL = {
  back: <Button size="xs" variant="ghost" shape="rounded">Back</Button>,
  eyebrow: "Library",
  description: "Everything kept so far.",
  meta: <span>Updated today</span>,
  actions: <Button size="sm" shape="rounded">New</Button>,
} satisfies Partial<PageHeaderProps>;

describe("PageHeader", () => {
  it("[molecules.page-header.heading] has exactly one heading, an h1 for the page level and an h2 for the section level", () => {
    expect(rendered({ ...FULL }).querySelectorAll("h1,h2,h3,h4,h5,h6")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Archive" })).toBeTruthy();
    cleanup();
    rendered({ ...FULL, level: "section" });
    expect(screen.getAllByRole("heading")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 2, name: "Archive" })).toBeTruthy();
  });

  it("[molecules.page-header.heading] takes the element from titleAs, whatever the level", () => {
    rendered({ titleAs: "h3" });
    expect(screen.getByRole("heading", { level: 3 })).toBeTruthy();
    cleanup();
    rendered({ level: "section", titleAs: "h1" });
    expect(screen.getByRole("heading", { level: 1 })).toBeTruthy();
    cleanup();
    rendered({ titleAs: "p" });
    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.getByText("Archive").tagName).toBe("P");
  });

  it("[molecules.page-header.levels] is a header element for page and a div for section, with no role of its own", () => {
    const page = rendered();
    expect(page.tagName).toBe("HEADER");
    expect(page.hasAttribute("role")).toBe(false);
    cleanup();
    const section = rendered({ level: "section" });
    expect(section.tagName).toBe("DIV");
    expect(section.hasAttribute("role")).toBe(false);
  });

  it("[molecules.page-header.levels] draws the title in the title role for page and the heading role for section", () => {
    for (const [level, variant] of [["page", "title"], ["section", "heading"]] as const) {
      rendered({ level });
      const classes = screen.getByRole("heading").className.split(" ");
      for (const name of resolveText({ variant }).split(" ")) expect(classes, level).toContain(name);
      cleanup();
    }
  });

  it("[molecules.page-header.order] lays the slots out in reading order: back, eyebrow, title, description, meta, actions", () => {
    rendered({ ...FULL });
    const order = [
      screen.getByRole("button", { name: "Back" }),
      screen.getByText("Library"),
      screen.getByRole("heading"),
      screen.getByText("Everything kept so far."),
      screen.getByText("Updated today"),
      screen.getByRole("button", { name: "New" }),
    ];
    for (let index = 1; index < order.length; index += 1) {
      expect(order[index - 1]!.compareDocumentPosition(order[index]!) & Node.DOCUMENT_POSITION_FOLLOWING, String(index)).toBeTruthy();
    }
  });

  it("[molecules.page-header.order] draws nothing for a slot that is not given", () => {
    const root = rendered();
    expect(root.querySelector(`.${pageHeaderActions}`)).toBeNull();
    expect(root.textContent).toBe("Archive");
    cleanup();
    expect(rendered({ actions: null, meta: null, eyebrow: null, back: null, description: null }).textContent).toBe("Archive");
  });

  it("[molecules.page-header.narrow] keeps the actions a sibling after the text block, the item that wraps beneath it", () => {
    const root = rendered({ ...FULL });
    const children = [...root.children];
    expect(children).toHaveLength(2);
    expect(children[0]!.className).toContain(pageHeaderMain);
    expect(children[1]!.className).toContain(pageHeaderActions);
  });

  it("[molecules.page-header.targets] sends ref, native attributes, className and data-testid to the root", () => {
    const ref = createRef<HTMLElement>();
    render(<PageHeader ref={ref} title="Archive" id="h" lang="ko" aria-label="Archive head" className="mine" data-testid="header" />);
    const root = screen.getByTestId("header");
    expect(ref.current).toBe(root);
    expect(root.id).toBe("h");
    expect(root.getAttribute("lang")).toBe("ko");
    expect(root.getAttribute("aria-label")).toBe("Archive head");
    expect(root.className).toContain("mine");
  });
});
