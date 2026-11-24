import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "../atoms/Button";
import { Icon } from "../primitives/Icon";
import { Panel } from "./Panel";
import { panelBody, panelBodyFlush, panelEdge, panelHead, panelHeadLine } from "./Panel.css";

afterEach(cleanup);

describe("Panel", () => {
  it("[components.panel.anatomy] is a section named by its title, a heading of level two unless titleAs says otherwise", () => {
    const { rerender } = render(<Panel title="Temperatures">Body</Panel>);
    const region = screen.getByRole("region", { name: "Temperatures" });
    expect(region.tagName).toBe("SECTION");
    expect(screen.getByRole("heading", { level: 2, name: "Temperatures" })).toBeTruthy();
    rerender(<Panel title="Temperatures" titleAs="h4">Body</Panel>);
    expect(screen.getByRole("heading", { level: 4, name: "Temperatures" })).toBeTruthy();
    rerender(<Panel title="Temperatures" titleAs="p">Body</Panel>);
    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.getByRole("region", { name: "Temperatures" })).toBeTruthy();
  });

  it("[components.panel.anatomy] has no header without a title and without actions, and keeps the body", () => {
    const { container } = render(<Panel aria-label="Plain">Body</Panel>);
    expect(container.querySelector(`.${panelHead}`)).toBeNull();
    expect(screen.getByRole("region", { name: "Plain" }).textContent).toBe("Body");
  });

  it("[components.panel.anatomy] puts the icon before the title and the actions after it", () => {
    render(<Panel title="Temperatures" icon={<Icon data-testid="icon"><path d="M1 1h2" /></Icon>} actions={<Button size="sm">Presets</Button>}>Body</Panel>);
    const head = document.querySelector(`.${panelHead}`) as HTMLElement;
    const order = [screen.getByTestId("icon"), screen.getByRole("heading"), screen.getByRole("button", { name: "Presets" })];
    for (let index = 1; index < order.length; index += 1) {
      expect(order[index - 1]!.compareDocumentPosition(order[index]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect(head.contains(order[2]!)).toBe(true);
  });

  it("[components.panel.surface] gives ref, native attributes, className, style and data-testid to the section", () => {
    const ref = createRef<HTMLElement>();
    render(<Panel ref={ref} title="Camera" id="cam" className="mine" style={{ opacity: 0.5 }} data-testid="panel">Body</Panel>);
    const section = screen.getByTestId("panel");
    expect(ref.current).toBe(section);
    expect(section.id).toBe("cam");
    expect(section.classList.contains("mine")).toBe(true);
    expect(section.style.opacity).toBe("0.5");
  });

  it("[components.panel.surface] passes border to the surface and leaves it off by default", () => {
    const { rerender } = render(<Panel title="Camera" data-testid="panel">Body</Panel>);
    const plain = [...screen.getByTestId("panel").classList];
    rerender(<Panel title="Camera" border data-testid="panel">Body</Panel>);
    expect([...screen.getByTestId("panel").classList].some((name) => !plain.includes(name))).toBe(true);
    rerender(<Panel title="Camera" shadow data-testid="panel">Body</Panel>);
    expect([...screen.getByTestId("panel").classList].length).toBeGreaterThan(plain.length);
  });

  it("[components.panel.forced-colors] carries the forced-colours edge unless it has a border of its own", () => {
    const { rerender } = render(<Panel title="Camera" data-testid="panel">Body</Panel>);
    expect(screen.getByTestId("panel").classList.contains(panelEdge)).toBe(true);
    rerender(<Panel title="Camera" border="top" data-testid="panel">Body</Panel>);
    expect(screen.getByTestId("panel").classList.contains(panelEdge)).toBe(false);
  });

  it("[components.panel.header] draws the line under the header only while the body shows", () => {
    render(<Panel title="Camera" collapsible>Body</Panel>);
    const head = () => document.querySelector(`.${panelHead}`) as HTMLElement;
    expect(head().classList.contains(panelHeadLine)).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Camera" }));
    expect(head().classList.contains(panelHeadLine)).toBe(false);
  });

  it("[components.panel.fold] folds from a small icon button named by the title, joined to the body by aria-expanded and aria-controls", () => {
    render(<Panel title="Camera" collapsible>Body text</Panel>);
    const toggle = screen.getByRole("button", { name: "Camera" });
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    const body = document.getElementById(toggle.getAttribute("aria-controls")!)!;
    expect(body.textContent).toBe("Body text");
    expect(body.hidden).toBe(false);
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(body.hidden).toBe(true);
  });

  it("[components.panel.fold] starts folded with defaultOpen false, and is controlled by open and onOpenChange", () => {
    const onOpenChange = vi.fn();
    const first = render(<Panel title="A" collapsible defaultOpen={false}>Body</Panel>);
    expect(screen.getByRole("button", { name: "A" }).getAttribute("aria-expanded")).toBe("false");
    first.unmount();
    render(<Panel title="B" collapsible open onOpenChange={onOpenChange}>Body</Panel>);
    fireEvent.click(screen.getByRole("button", { name: "B" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("button", { name: "B" }).getAttribute("aria-expanded")).toBe("true");
  });

  it("[components.panel.fold] has no fold button unless collapsible, and a collapsible panel without a title reports a development error", () => {
    render(<Panel title="Plain">Body</Panel>);
    expect(screen.queryByRole("button")).toBeNull();
    cleanup();
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    // @ts-expect-error a collapsible Panel has a title
    render(<Panel collapsible aria-label="No title">Body</Panel>);
    expect(error.mock.calls.some(([message]) => String(message).startsWith("[paper-ui] A collapsible Panel needs a title"))).toBe(true);
    expect(error.mock.calls.length).toBe(1);
    cleanup();
    render(<Panel collapsible title="  " aria-label="Blank">Body</Panel>);
    expect(error.mock.calls.length).toBe(2);
    expect(screen.queryByRole("button")).toBeNull();
    error.mockRestore();
  });

  it("[atoms.names.dev-warning] a collapsible Panel without a title logs the development error once per mount, not on each render", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      // @ts-expect-error a collapsible Panel has a title
      const view = render(<Panel collapsible>Body</Panel>);
      // @ts-expect-error a collapsible Panel has a title
      view.rerender(<Panel collapsible className="again">Body</Panel>);
      expect(error).toHaveBeenCalledTimes(1);
      cleanup();
      error.mockClear();
      render(<Panel>No fold</Panel>);
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
    }
  });

  it("[components.panel.body] pads the body, or leaves it to its content with flush", () => {
    const { rerender } = render(<Panel title="Camera">Body</Panel>);
    const body = () => screen.getByText("Body");
    expect(body().classList.contains(panelBody)).toBe(true);
    rerender(<Panel title="Camera" flush>Body</Panel>);
    expect(body().classList.contains(panelBodyFlush)).toBe(true);
    expect(body().classList.contains(panelBody)).toBe(false);
  });
});
