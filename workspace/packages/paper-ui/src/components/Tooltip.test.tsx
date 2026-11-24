import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "../atoms/Button";
import { IconButton } from "../atoms/IconButton";
import { Dialog } from "./Dialog";
import { Tooltip } from "./Tooltip";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const OPEN = 200;
const CLOSE = 100;
const tip = () => screen.queryByRole("tooltip");
const trigger = () => screen.getByRole("button", { name: "Save" });
const hover = (element: Element, pointerType = "mouse") => fireEvent.pointerEnter(element, { pointerType });
const leave = (element: Element) => fireEvent.pointerLeave(element, { pointerType: "mouse" });
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
const keyboardFocus = (visible: boolean) => {
  const matches = Element.prototype.matches;
  vi.spyOn(Element.prototype, "matches").mockImplementation(function (this: Element, selector: string) {
    return selector === ":focus-visible" ? visible : matches.call(this, selector);
  });
};

const sample = (props: Partial<Parameters<typeof Tooltip>[0]> = {}) => (
  <Tooltip {...props}>
    <IconButton as={Tooltip.Trigger} aria-label="Save"><svg aria-hidden="true" /></IconButton>
    <Tooltip.Content>Saves the file</Tooltip.Content>
  </Tooltip>
);

describe("Tooltip", () => {
  it("[components.tooltip.anatomy] shows its text in a role=tooltip box that the trigger is described by while it is open", () => {
    render(sample({ defaultOpen: true }));
    const box = screen.getByRole("tooltip");
    expect(box.textContent).toBe("Saves the file");
    expect(trigger().getAttribute("aria-describedby")).toBe(box.id);
    expect(trigger().tagName).toBe("BUTTON");
  });

  it("[components.tooltip.anatomy] renders nothing and no aria-describedby while closed", () => {
    render(sample());
    expect(tip()).toBeNull();
    expect(trigger().hasAttribute("aria-describedby")).toBe(false);
  });

  it("[components.tooltip.anatomy] keeps the caller's aria-describedby beside its own, and puts ref, className and data-testid on the right boxes", () => {
    const ref = createRef<HTMLSpanElement>();
    const contentRef = createRef<HTMLDivElement>();
    render(
      <Tooltip defaultOpen>
        <Tooltip.Trigger as="span" ref={ref} className="mine" aria-describedby="note"><button>Save</button></Tooltip.Trigger>
        <Tooltip.Content ref={contentRef} className="theirs" data-testid="tip" aria-label="Hint">Saves the file</Tooltip.Content>
      </Tooltip>,
    );
    const box = screen.getByTestId("tip");
    expect(ref.current?.tagName).toBe("SPAN");
    expect(ref.current?.classList.contains("mine")).toBe(true);
    expect(ref.current?.getAttribute("aria-describedby")).toBe(`note ${box.id}`);
    expect(contentRef.current).toBe(box);
    expect(box.getAttribute("role")).toBe("tooltip");
    expect(box.classList.contains("theirs")).toBe(true);
    expect(box.getAttribute("aria-label")).toBe("Hint");
  });

  it("[components.tooltip.name] an Atom given the Trigger keeps its own element and its accessible name while the tooltip is open", () => {
    render(sample({ defaultOpen: true }));
    expect(screen.getByRole("button", { name: "Save" })).toBe(trigger());
    expect(screen.getByRole("tooltip").getAttribute("aria-label")).toBeNull();
  });

  it("[components.tooltip.anatomy] a bare Trigger is a button of type button, so it never submits a form", () => {
    render(<Tooltip><Tooltip.Trigger>Save</Tooltip.Trigger><Tooltip.Content>Hint</Tooltip.Content></Tooltip>);
    expect(trigger().getAttribute("type")).toBe("button");
  });

  it("[components.tooltip.anatomy] throws when a part is used outside Tooltip", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Tooltip.Content>Text</Tooltip.Content>)).toThrow(/inside <Tooltip>/);
    expect(() => render(<Tooltip.Trigger>Text</Tooltip.Trigger>)).toThrow(/inside <Tooltip>/);
  });

  it("[components.tooltip.state] is controlled by open and tells the owner with onOpenChange", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(sample({ open: false, onOpenChange }));
    vi.useFakeTimers();
    hover(trigger());
    wait(OPEN);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(tip()).toBeNull();
    rerender(sample({ open: true, onOpenChange }));
    expect(tip()).not.toBeNull();
    rerender(sample({ open: false, onOpenChange }));
    expect(tip()).toBeNull();
  });

  it("[components.tooltip.state] starts open with defaultOpen and then follows the pointer", () => {
    render(sample({ defaultOpen: true }));
    vi.useFakeTimers();
    expect(tip()).not.toBeNull();
    leave(trigger());
    wait(CLOSE);
    expect(tip()).toBeNull();
  });

  it("[components.tooltip.state] never opens while disabled, and closes when it becomes disabled", () => {
    vi.useFakeTimers();
    const { rerender } = render(sample({ disabled: true }));
    hover(trigger());
    wait(OPEN * 3);
    expect(tip()).toBeNull();
    rerender(sample({ defaultOpen: true, disabled: false }));
    hover(trigger());
    wait(OPEN);
    expect(tip()).not.toBeNull();
    rerender(sample({ defaultOpen: true, disabled: true }));
    expect(tip()).toBeNull();
    expect(trigger().hasAttribute("aria-describedby")).toBe(false);
  });

  it("[components.tooltip.opening] hover opens after openDelay and leaving closes after closeDelay", () => {
    vi.useFakeTimers();
    render(sample());
    hover(trigger());
    wait(OPEN - 1);
    expect(tip()).toBeNull();
    wait(1);
    expect(tip()).not.toBeNull();
    leave(trigger());
    wait(CLOSE - 1);
    expect(tip()).not.toBeNull();
    wait(1);
    expect(tip()).toBeNull();
  });

  it("[components.tooltip.opening] takes openDelay and closeDelay from the props", () => {
    vi.useFakeTimers();
    render(sample({ openDelay: 500, closeDelay: 0 }));
    hover(trigger());
    wait(499);
    expect(tip()).toBeNull();
    wait(1);
    expect(tip()).not.toBeNull();
    leave(trigger());
    expect(tip()).toBeNull();
  });

  it("[components.tooltip.opening] a pointer that leaves before openDelay never opens it", () => {
    vi.useFakeTimers();
    render(sample());
    hover(trigger());
    wait(OPEN - 50);
    leave(trigger());
    wait(OPEN * 2);
    expect(tip()).toBeNull();
  });

  it("[components.tooltip.opening] keyboard focus opens at once, and blur closes after closeDelay", () => {
    vi.useFakeTimers();
    keyboardFocus(true);
    render(sample());
    act(() => trigger().focus());
    expect(tip()).not.toBeNull();
    act(() => trigger().blur());
    wait(CLOSE);
    expect(tip()).toBeNull();
  });

  it("[components.tooltip.opening] focus that is not focus-visible, such as a mouse press, does not open it", () => {
    vi.useFakeTimers();
    keyboardFocus(false);
    render(sample());
    act(() => trigger().focus());
    wait(OPEN * 3);
    expect(tip()).toBeNull();
  });

  it("[components.tooltip.touch] a touch pointer does not open it", () => {
    vi.useFakeTimers();
    render(sample());
    hover(trigger(), "touch");
    wait(OPEN * 3);
    expect(tip()).toBeNull();
  });

  it("[components.tooltip.hoverable] stays open while the pointer is on the content, and closes after it leaves", () => {
    vi.useFakeTimers();
    render(sample({ defaultOpen: true }));
    leave(trigger());
    wait(CLOSE - 10);
    hover(tip()!);
    wait(CLOSE * 5);
    expect(tip()).not.toBeNull();
    leave(tip()!);
    wait(CLOSE);
    expect(tip()).toBeNull();
  });

  it("[components.tooltip.escape] closes on Escape and leaves focus where it was", () => {
    keyboardFocus(true);
    render(<>{sample({ defaultOpen: true })}<button>Other</button></>);
    act(() => trigger().focus());
    fireEvent.keyDown(trigger(), { key: "Escape" });
    expect(tip()).toBeNull();
    expect(document.activeElement).toBe(trigger());
  });

  it("[components.tooltip.escape] an Escape that closes a tooltip does not close the dialog around it, and the next one does", () => {
    function Page() {
      const [open, setOpen] = useState(true);
      return (
        <Dialog open={open} onOpenChange={setOpen}>
          <Dialog.Content title="Report">
            <Tooltip defaultOpen>
              <IconButton as={Tooltip.Trigger} aria-label="Save"><svg aria-hidden="true" /></IconButton>
              <Tooltip.Content>Saves the file</Tooltip.Content>
            </Tooltip>
          </Dialog.Content>
        </Dialog>
      );
    }
    render(<Page />);
    expect(tip()).not.toBeNull();
    act(() => trigger().focus());
    fireEvent.keyDown(trigger(), { key: "Escape" });
    expect(tip()).toBeNull();
    expect(screen.getByRole("dialog", { name: "Report" })).toBeTruthy();
    fireEvent.keyDown(trigger(), { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Report" })).toBeNull();
  });

  it("[components.tooltip.content] logs a development error when the content holds an interactive element", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { unmount } = render(sample({ defaultOpen: true }));
    expect(error).not.toHaveBeenCalled();
    unmount();
    render(
      <Tooltip defaultOpen>
        <Tooltip.Trigger>Save</Tooltip.Trigger>
        <Tooltip.Content>Saves <a href="/docs">the file</a></Tooltip.Content>
      </Tooltip>,
    );
    expect(error).toHaveBeenCalledTimes(1);
    expect(String(error.mock.calls[0]?.[0])).toContain("must not hold interactive elements");
  });

  it("[components.tooltip.content] is not focusable and never takes focus", () => {
    render(sample({ defaultOpen: true }));
    expect(screen.getByRole("tooltip").hasAttribute("tabindex")).toBe(false);
    expect(document.activeElement).toBe(document.body);
  });

  it("[components.tooltip.disabled] a wrapper span around a disabled button still opens it on hover, while a disabled button given the Trigger does not", () => {
    vi.useFakeTimers();
    render(
      <Tooltip>
        <Tooltip.Trigger as="span" data-testid="wrapper"><Button disabled>Save</Button></Tooltip.Trigger>
        <Tooltip.Content>Needs a name first</Tooltip.Content>
      </Tooltip>,
    );
    hover(screen.getByTestId("wrapper"));
    wait(OPEN);
    expect(tip()?.textContent).toBe("Needs a name first");
    expect(screen.getByTestId("wrapper").getAttribute("aria-describedby")).toBe(tip()?.id);
  });
});
