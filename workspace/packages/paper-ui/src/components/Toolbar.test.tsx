import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "../atoms/Button";
import { Icon } from "../primitives/Icon";
import { Toolbar } from "./Toolbar";

afterEach(cleanup);

const glyph = <Icon><path d="M4 6h16" /></Icon>;

function Bar({ orientation, disabledMiddle = false }: { orientation?: "horizontal" | "vertical"; disabledMiddle?: boolean }) {
  return (
    <Toolbar aria-label="Format" orientation={orientation}>
      <Toolbar.Group aria-label="Text">
        <Toolbar.Button icon={glyph} aria-label="Bold" />
        <Toolbar.Button icon={glyph} aria-label="Italic" disabled={disabledMiddle} />
      </Toolbar.Group>
      <Toolbar.Divider />
      <Toolbar.Group aria-label="Lists">
        <Toolbar.Button>Bullets</Toolbar.Button>
        <Toolbar.Button>Numbers</Toolbar.Button>
      </Toolbar.Group>
    </Toolbar>
  );
}

const tabStops = () => screen.getAllByRole("button").filter((button) => button.tabIndex === 0);
const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
const focus = (name: string) => act(() => screen.getByRole("button", { name }).focus());

describe("Toolbar", () => {
  it("[components.toolbar.roving] is a named toolbar with one tab stop, and the arrow keys, Home and End move focus", () => {
    render(<Bar />);
    const toolbar = screen.getByRole("toolbar", { name: "Format" });
    expect(toolbar.getAttribute("aria-orientation")).toBe("horizontal");
    expect(tabStops().map((button) => button.getAttribute("aria-label") ?? button.textContent)).toEqual(["Bold"]);
    focus("Bold");
    press("ArrowRight");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Italic" }));
    expect(tabStops()).toEqual([screen.getByRole("button", { name: "Italic" })]);
    press("End");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Numbers" }));
    press("ArrowRight");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Numbers" }));
    press("ArrowLeft");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Bullets" }));
    press("Home");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Bold" }));
  });

  it("[components.toolbar.roving] mirrors Left and Right in a right-to-left toolbar", () => {
    render(
      <Toolbar aria-label="Format" dir="rtl">
        <Toolbar.Button>One</Toolbar.Button>
        <Toolbar.Button>Two</Toolbar.Button>
        <Toolbar.Button>Three</Toolbar.Button>
      </Toolbar>,
    );
    focus("One");
    press("ArrowLeft");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Two" }));
    press("ArrowRight");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "One" }));
  });

  it("[components.toolbar.roving] moves with Up and Down, not Left and Right, when vertical", () => {
    render(<Bar orientation="vertical" />);
    expect(screen.getByRole("toolbar").getAttribute("aria-orientation")).toBe("vertical");
    focus("Bold");
    press("ArrowRight");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Bold" }));
    press("ArrowDown");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Italic" }));
  });

  it("[components.toolbar.roving] skips a disabled button in the arrow order and keeps it out of the tab order", () => {
    render(<Bar disabledMiddle />);
    const italic = screen.getByRole("button", { name: "Italic" });
    expect((italic as HTMLButtonElement).disabled).toBe(true);
    expect(italic.tabIndex).toBe(-1);
    focus("Bold");
    press("ArrowRight");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Bullets" }));
  });

  it("[components.toolbar.pressed] a selected button is pressed and wears the chosen look, an unselected one is not pressed, and a plain one has no state", () => {
    const onClick = vi.fn();
    render(
      <Toolbar aria-label="Format">
        <Toolbar.Button icon={glyph} aria-label="Bold" selected onClick={onClick} />
        <Toolbar.Button icon={glyph} aria-label="Italic" selected={false} />
        <Toolbar.Button icon={glyph} aria-label="Undo" />
      </Toolbar>,
    );
    const bold = screen.getByRole("button", { name: "Bold" });
    expect(bold.getAttribute("aria-pressed")).toBe("true");
    expect(bold.hasAttribute("data-selected")).toBe(true);
    expect(screen.getByRole("button", { name: "Italic" }).getAttribute("aria-pressed")).toBe("false");
    expect(screen.getByRole("button", { name: "Undo" }).hasAttribute("aria-pressed")).toBe(false);
    fireEvent.click(bold);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(bold.getAttribute("aria-pressed")).toBe("true");
  });

  it("[components.toolbar.groups] a group is a named role group and a divider is a separator across the row", () => {
    const { rerender } = render(<Bar />);
    expect(screen.getByRole("group", { name: "Text" }).querySelectorAll("button").length).toBe(2);
    expect(screen.getByRole("group", { name: "Lists" })).toBeTruthy();
    expect(screen.getByRole("separator").getAttribute("aria-orientation")).toBe("vertical");
    rerender(<Bar orientation="vertical" />);
    expect(screen.getByRole("separator").getAttribute("aria-orientation")).toBe("horizontal");
  });

  it("[components.toolbar.buttons] buttons are rounded ghost buttons of the toolbar's size, and an icon-only one keeps its name", () => {
    render(
      <Toolbar aria-label="Format" size="lg">
        <Toolbar.Button icon={glyph} aria-label="Bold" />
        <Toolbar.Button icon={glyph} size="xs">Small</Toolbar.Button>
      </Toolbar>,
    );
    const bold = screen.getByRole("button", { name: "Bold" });
    const small = screen.getByRole("button", { name: "Small" });
    expect(bold.querySelector("svg")).toBeTruthy();
    expect(small.querySelector("svg")).toBeTruthy();
    cleanup();
    render(<><Button variant="ghost" shape="rounded" gap="sm" size="lg">Plain</Button><Button variant="ghost" shape="rounded" gap="sm" size="xs">Plain xs</Button></>);
    const plain = screen.getByRole("button", { name: "Plain" });
    const plainXs = screen.getByRole("button", { name: "Plain xs" });
    const missing = (from: Element, onto: Element) => [...from.classList].filter((name) => !onto.classList.contains(name));
    expect(missing(plainXs, small)).toEqual([]);
    expect(missing(plain, small).length).toBeGreaterThan(0);
    cleanup();
    render(
      <Toolbar aria-label="Format" size="lg">
        <Toolbar.Button>Plain</Toolbar.Button>
      </Toolbar>,
    );
    const inherited = screen.getByRole("button", { name: "Plain" });
    expect(missing(plain, inherited)).toEqual([]);
    expect(missing(plainXs, inherited).length).toBeGreaterThan(0);
  });

  it("[components.toolbar.surface] gives ref, native attributes, className, style and data-testid to the toolbar element and a button's to the button", () => {
    const ref = createRef<HTMLDivElement>();
    const buttonRef = createRef<HTMLElement>();
    render(
      <Toolbar ref={ref} aria-label="Format" id="bar" className="mine" style={{ opacity: 0.5 }} data-testid="bar">
        <Toolbar.Button ref={buttonRef} icon={glyph} aria-label="Bold" title="Bold (B)" className="tool" data-testid="bold" />
      </Toolbar>,
    );
    const toolbar = screen.getByTestId("bar");
    expect(ref.current).toBe(toolbar);
    expect(toolbar.getAttribute("role")).toBe("toolbar");
    expect(toolbar.id).toBe("bar");
    expect(toolbar.classList.contains("mine")).toBe(true);
    expect(toolbar.style.opacity).toBe("0.5");
    const bold = screen.getByTestId("bold");
    expect(buttonRef.current).toBe(bold);
    expect(bold.title).toBe("Bold (B)");
    expect(bold.classList.contains("tool")).toBe(true);
  });
});
