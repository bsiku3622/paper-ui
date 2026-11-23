import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { segmentPaint } from "../primitives/paint/recipes.css";
import { Tabs } from "./Tabs";

afterEach(cleanup);

const tabs = (props: Partial<Parameters<typeof Tabs>[0]> = {}) => (
  <Tabs defaultValue="a" {...props}>
    <Tabs.List aria-label="Sections">
      <Tabs.Tab value="a">One</Tabs.Tab>
      <Tabs.Tab value="b" count={3}>Two</Tabs.Tab>
      <Tabs.Tab value="c" disabled>Three</Tabs.Tab>
      <Tabs.Tab value="d">Four</Tabs.Tab>
    </Tabs.List>
    <Tabs.Panel value="a">Panel one</Tabs.Panel>
    <Tabs.Panel value="b">Panel two</Tabs.Panel>
    <Tabs.Panel value="c">Panel three</Tabs.Panel>
    <Tabs.Panel value="d">Panel four</Tabs.Panel>
  </Tabs>
);

const tab = (name: string) => screen.getByRole("tab", { name: new RegExp(`^${name}`) });

describe("Tabs", () => {
  it("[components.tabs.roles] is a named tablist of tabs with tabpanels, and says which tab is selected", () => {
    render(tabs());
    expect(screen.getByRole("tablist", { name: "Sections" })).toBeTruthy();
    expect(screen.getAllByRole("tab").length).toBe(4);
    expect(tab("One").getAttribute("aria-selected")).toBe("true");
    expect(tab("Two").getAttribute("aria-selected")).toBe("false");
    expect(screen.getByRole("tabpanel").textContent).toBe("Panel one");
  });

  it("[components.tabs.roles] has one Tab stop in the list, and Tab goes on to the selected panel", () => {
    render(tabs());
    expect(tab("One").tabIndex).toBe(0);
    expect(tab("Two").tabIndex).toBe(-1);
    expect(screen.getByRole("tabpanel").tabIndex).toBe(0);
  });

  it("[components.tabs.ids] pairs every tab with its panel through aria-controls and aria-labelledby, and hides the others", () => {
    const { container } = render(tabs());
    for (const name of ["One", "Two", "Four"]) {
      const panelId = tab(name).getAttribute("aria-controls")!;
      const panel = container.ownerDocument.getElementById(panelId)!;
      expect(panel.getAttribute("role")).toBe("tabpanel");
      expect(panel.getAttribute("aria-labelledby")).toBe(tab(name).id);
    }
    const hidden = container.querySelectorAll("[role=tabpanel][hidden]");
    expect(hidden.length).toBe(3);
  });

  it("[components.tabs.ids] gives two Tabs on one page ids that do not meet, even with the same values", () => {
    render(<>{tabs()}{tabs()}</>);
    const ids = screen.getAllByRole("tab", { name: /^One/ }).map((node) => node.id);
    expect(new Set(ids).size).toBe(2);
  });

  it("[components.tabs.keyboard] moves with the arrow keys, Home and End, past a disabled tab", () => {
    render(tabs());
    act(() => tab("Two").focus());
    fireEvent.keyDown(tab("Two"), { key: "ArrowRight" });
    expect(document.activeElement).toBe(tab("Four"));
    fireEvent.keyDown(tab("Four"), { key: "Home" });
    expect(document.activeElement).toBe(tab("One"));
    fireEvent.keyDown(tab("One"), { key: "End" });
    expect(document.activeElement).toBe(tab("Four"));
    fireEvent.keyDown(tab("Four"), { key: "ArrowLeft" });
    expect(document.activeElement).toBe(tab("Two"));
  });

  it("[components.tabs.activation] selects as focus arrives by default, and tells the owner", () => {
    const onValueChange = vi.fn();
    render(tabs({ onValueChange }));
    act(() => tab("One").focus());
    fireEvent.keyDown(tab("One"), { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith("b");
    expect(tab("Two").getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toBe("Panel two");
  });

  it("[components.tabs.activation] with manual activation only moves focus until Enter, Space or a press", () => {
    const onValueChange = vi.fn();
    render(tabs({ activation: "manual", onValueChange }));
    act(() => tab("One").focus());
    fireEvent.keyDown(tab("One"), { key: "ArrowRight" });
    expect(document.activeElement).toBe(tab("Two"));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(tab("One").getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(tab("Two"), { key: "Enter" });
    fireEvent.click(tab("Two"));
    expect(onValueChange).toHaveBeenLastCalledWith("b");
    expect(tab("Two").getAttribute("aria-selected")).toBe("true");
  });

  it("[components.tabs.activation] holds the value its owner gives and only asks for a change", () => {
    const onValueChange = vi.fn();
    render(tabs({ value: "a", defaultValue: undefined, onValueChange }));
    fireEvent.click(tab("Two"));
    expect(onValueChange).toHaveBeenCalledWith("b");
    expect(tab("One").getAttribute("aria-selected")).toBe("true");
  });

  it("[components.tabs.activation] never selects a disabled tab", () => {
    const onValueChange = vi.fn();
    render(tabs({ onValueChange }));
    fireEvent.click(tab("Three"));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("[components.tabs.paint] draws the underline look with the SegmentControl underline paints and a sliding rule", () => {
    render(tabs());
    const list = screen.getByRole("tablist");
    expect(list.classList.contains(segmentPaint.underline)).toBe(true);
    expect(list.querySelectorAll(":scope > span[aria-hidden]").length).toBe(1);
    expect(list.querySelector(":scope > span[aria-hidden]")!.classList.contains(segmentPaint.underlineThumb)).toBe(true);
  });

  it("[components.tabs.paint] draws the pill look with the SegmentControl outline paints, no rule and no check", () => {
    render(tabs({ variant: "pill" }));
    const list = screen.getByRole("tablist");
    expect(list.classList.contains(segmentPaint.outline)).toBe(true);
    expect(list.querySelectorAll(":scope > span[aria-hidden]").length).toBe(0);
    expect(tab("One").classList.contains(segmentPaint.outlineItem)).toBe(true);
    expect(tab("One").querySelector("svg")).toBeNull();
  });

  it("[components.tabs.paint] shows icon and count inside the tab and keeps the name the words", () => {
    render(<Tabs defaultValue="a"><Tabs.List aria-label="x"><Tabs.Tab value="a" icon={<svg data-testid="i" />} count={7}>Inbox</Tabs.Tab></Tabs.List></Tabs>);
    expect(screen.getByTestId("i")).toBeTruthy();
    expect(screen.getByRole("tab").textContent).toBe("Inbox7");
  });

  it("[components.tabs.roles] sends ref and native attributes to the element that carries the meaning", () => {
    const root = { current: null as HTMLDivElement | null };
    const list = { current: null as HTMLDivElement | null };
    const first = { current: null as HTMLButtonElement | null };
    render(
      <Tabs ref={root} defaultValue="a" data-testid="root" className="mine">
        <Tabs.List ref={list} aria-label="x" data-testid="list"><Tabs.Tab ref={first} value="a" data-testid="tab">A</Tabs.Tab></Tabs.List>
        <Tabs.Panel value="a" data-testid="panel">P</Tabs.Panel>
      </Tabs>,
    );
    expect(root.current).toBe(screen.getByTestId("root"));
    expect(root.current!.className).toContain("mine");
    expect(list.current).toBe(screen.getByRole("tablist"));
    expect(first.current).toBe(screen.getByTestId("tab"));
    expect(screen.getByTestId("panel").getAttribute("role")).toBe("tabpanel");
  });

  it("[components.tabs.roles] keeps one Tab stop on the first enabled tab when the value matches no tab", () => {
    render(tabs({ value: "gone" }));
    expect(screen.getAllByRole("tab").filter((item) => item.getAttribute("aria-selected") === "true").length).toBe(0);
    expect(screen.queryByRole("tabpanel")).toBeNull();
    expect(screen.getAllByRole("tab").map((item) => item.tabIndex)).toEqual([0, -1, -1, -1]);
  });

  it("[components.tabs.roles] keeps one Tab stop on the first enabled tab when the selected tab is disabled", () => {
    render(tabs({ defaultValue: "c" }));
    expect(tab("Three").getAttribute("aria-selected")).toBe("true");
    expect(screen.getAllByRole("tab").map((item) => item.tabIndex)).toEqual([0, -1, -1, -1]);
  });
});
