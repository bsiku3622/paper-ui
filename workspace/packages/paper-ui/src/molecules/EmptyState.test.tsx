import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { Button } from "../atoms/Button";
import { Icon } from "../primitives/Icon";
import { paintClass } from "../primitives/paint/Paint";
import { restingShadow } from "../primitives/paint/Surface.css";
import { resolveInk, resolveText } from "../resolvers";
import { EMPTY_STATE_SIZES } from "../tokens";
import { EmptyState, type EmptyStateTitleElement } from "./EmptyState";
import { emptyStateIcon } from "./EmptyState.css";

afterEach(cleanup);

const rendered = (props: Partial<Parameters<typeof EmptyState>[0]> = {}) => {
  render(<EmptyState data-testid="empty" title="Nothing here" {...props} />);
  return screen.getByTestId("empty");
};

const classesOf = (element: Element, expected: string) => expected.split(" ").every((name) => element.classList.contains(name));

describe("EmptyState", () => {
  it("[molecules.empty-state.semantics] has no role and no live attribute anywhere in its subtree", () => {
    const root = rendered({ description: "Add one.", icon: <Icon><path d="M1 1h2" /></Icon>, action: <Button>Add</Button> });
    for (const element of [root, ...root.querySelectorAll("*")]) {
      expect(element.hasAttribute("role"), element.tagName).toBe(false);
      expect(element.hasAttribute("aria-live"), element.tagName).toBe(false);
    }
  });

  it("[molecules.empty-state.semantics] puts the title in a p by default and in the element titleAs names", () => {
    expect(rendered().querySelector("p")!.textContent).toBe("Nothing here");
    cleanup();
    for (const tag of ["h2", "h3", "h4", "h5", "h6", "p", "div"] as const satisfies readonly EmptyStateTitleElement[]) {
      const root = rendered({ titleAs: tag });
      expect(root.firstElementChild!.tagName.toLowerCase(), tag).toBe(tag);
      expect(root.firstElementChild!.textContent).toBe("Nothing here");
      cleanup();
    }
  });

  it("[molecules.empty-state.sizes] has the two sizes of the vocabulary and md is the default", () => {
    expect([...EMPTY_STATE_SIZES]).toEqual(["sm", "md"]);
    const title = rendered().firstElementChild!;
    expect(classesOf(title, resolveText({ variant: "subheading" }))).toBe(true);
  });

  it("[molecules.empty-state.sizes] md is a subheading title with a body description, both read in the roles the docs name", () => {
    const root = rendered({ description: "Add one." });
    expect(classesOf(root.children[0]!, resolveText({ variant: "subheading" }))).toBe(true);
    expect(classesOf(root.children[1]!, resolveText({ variant: "body", ink: "secondary" }))).toBe(true);
  });

  it("[molecules.empty-state.sizes] sm is a strong secondary caption title with a caption description", () => {
    const root = rendered({ size: "sm", description: "Add one." });
    expect(classesOf(root.children[0]!, resolveText({ variant: "caption", strong: true, ink: "secondary" }))).toBe(true);
    expect(classesOf(root.children[1]!, resolveText({ variant: "caption", ink: "secondary" }))).toBe(true);
  });

  it("[molecules.empty-state.sizes] never reads a tertiary ink", () => {
    for (const size of EMPTY_STATE_SIZES) {
      const root = rendered({ size, description: "Add one.", icon: <Icon><path d="M1 1h2" /></Icon> });
      for (const element of [root, ...root.querySelectorAll("*")]) expect(element.classList.contains(resolveInk("tertiary")), `${size} ${element.tagName}`).toBe(false);
      cleanup();
    }
  });

  it("[molecules.empty-state.slots] draws the icon first, hidden from assistive technology, then title, description and action in order", () => {
    const root = rendered({ description: "Add one.", icon: <Icon data-testid="mine"><path d="M1 1h2" /></Icon>, action: <Button>Add</Button> });
    const cell = screen.getByTestId("mine").parentElement!;
    expect(cell.getAttribute("aria-hidden")).toBe("true");
    expect(cell.className).toContain(emptyStateIcon.md);
    const order = [cell, screen.getByText("Nothing here"), screen.getByText("Add one."), screen.getByRole("button", { name: "Add" })];
    for (let index = 1; index < order.length; index += 1) expect(order[index - 1]!.compareDocumentPosition(order[index]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(root.contains(order[3]!)).toBe(true);
  });

  it("[molecules.empty-state.slots] draws only what it is given", () => {
    expect(rendered().children).toHaveLength(1);
    cleanup();
    expect(rendered({ description: "", icon: null, action: null }).children).toHaveLength(1);
    cleanup();
    expect(rendered({ size: "sm", icon: <Icon><path d="M1 1h2" /></Icon> }).querySelector(`.${emptyStateIcon.sm}`)).not.toBeNull();
  });

  it("[molecules.empty-state.paint] draws no face, line or shadow of its own", () => {
    const className = rendered({ description: "Add one." }).className;
    expect(className).not.toContain(restingShadow);
    expect(paintClass({ variant: "soft" }).split(" ").some((name) => className.split(" ").includes(name))).toBe(false);
  });

  it("[molecules.empty-state.targets] sends ref, native attributes, className and data-testid to the root", () => {
    const ref = createRef<HTMLDivElement>();
    render(<EmptyState ref={ref} id="e" lang="ko" aria-label="Archive" className="mine" data-testid="empty" title="x" />);
    const root = screen.getByTestId("empty");
    expect(ref.current).toBe(root);
    expect(root.id).toBe("e");
    expect(root.getAttribute("lang")).toBe("ko");
    expect(root.getAttribute("aria-label")).toBe("Archive");
    expect(root.className).toContain("mine");
  });
});
