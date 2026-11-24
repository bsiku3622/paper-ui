import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef, useRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "../atoms/Button";
import { PaperProvider } from "../theme/PaperProvider";
import { Dialog } from "./Dialog";
import { dialogSize } from "./Dialog.css";

afterEach(cleanup);

const open = (content: Parameters<typeof Dialog.Content>[0] = { title: "Delete benchy.gcode?" }, root: Parameters<typeof Dialog>[0] = { defaultOpen: true, children: null }) =>
  render(<Dialog {...root}><Dialog.Content {...content} /></Dialog>);

describe("Dialog", () => {
  it("[atoms.names.dev-warning] logs one development error on mount for a title that draws no text, and none for a title", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      open({ title: "Delete benchy.gcode?" });
      expect(error).not.toHaveBeenCalled();
      cleanup();
      open({ title: "  " });
      expect(error).toHaveBeenCalledTimes(1);
      expect(String(error.mock.calls[0]?.[0])).toBe("[paper-ui] Dialog needs a title: the title names the dialog.");
    } finally {
      error.mockRestore();
    }
  });

  it("[components.dialog.anatomy] is a modal dialog on Floating: aria-modal, a scrim, and no content while closed", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { rerender } = render(<Dialog><Dialog.Content title="Title">Body</Dialog.Content></Dialog>);
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(<Dialog open><Dialog.Content title="Title">Body</Dialog.Content></Dialog>);
    error.mockRestore();
    const dialog = screen.getByRole("dialog");
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(dialog.parentElement?.getAttribute("aria-hidden")).toBeNull();
    expect(dialog.textContent).toContain("Body");
  });

  it("[components.dialog.anatomy] opens from Dialog.Trigger and closes from Dialog.Close, both given to an Atom with as", () => {
    render(
      <Dialog>
        <Button as={Dialog.Trigger}>Open</Button>
        <Dialog.Content title="Sure?" actions={<Button as={Dialog.Close}>Cancel</Button>} />
      </Dialog>,
    );
    const trigger = screen.getByRole("button", { name: "Open" });
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "Sure?" })).toBeTruthy();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("[components.dialog.anatomy] is controlled by open and onOpenChange", () => {
    const onOpenChange = vi.fn();
    render(<Dialog open onOpenChange={onOpenChange}><Dialog.Content title="Title" actions={<Button as={Dialog.Close}>Close now</Button>} /></Dialog>);
    fireEvent.click(screen.getByRole("button", { name: "Close now" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("[components.dialog.name] names the dialog by its title and describes it by its description", () => {
    open({ title: "Delete benchy.gcode?", description: "This cannot be undone." });
    const dialog = screen.getByRole("dialog", { name: "Delete benchy.gcode?", description: "This cannot be undone." });
    expect(screen.getByRole("heading", { level: 2, name: "Delete benchy.gcode?" })).toBeTruthy();
    expect(dialog.getAttribute("aria-describedby")).toBeTruthy();
    cleanup();
    open({ title: "No description" });
    expect(screen.getByRole("dialog").hasAttribute("aria-describedby")).toBe(false);
  });

  it("[components.dialog.name] is a dialog, or an alertdialog when asked", () => {
    const { unmount } = open({ title: "Title" });
    expect(screen.getByRole("dialog")).toBeTruthy();
    unmount();
    open({ title: "Title", role: "alertdialog" });
    expect(screen.getByRole("alertdialog", { name: "Title" })).toBeTruthy();
  });

  it("[components.dialog.name] leaves dismissal as it is for an alertdialog: a press outside closes it unless dismissable says otherwise", () => {
    const onOpenChange = vi.fn();
    const outside = () => {
      const target = screen.getByText("Outside");
      fireEvent.pointerDown(target);
      fireEvent.pointerUp(target);
      fireEvent.click(target);
    };
    const mount = (dismissable?: boolean) => render(
      <>
        <p>Outside</p>
        <Dialog defaultOpen onOpenChange={onOpenChange}><Dialog.Content title="Delete?" role="alertdialog" dismissable={dismissable} /></Dialog>
      </>,
    );
    const view = mount();
    outside();
    expect(onOpenChange).toHaveBeenCalledWith(false);
    view.unmount();
    onOpenChange.mockClear();
    mount(false);
    outside();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("[components.dialog.name] leaves Escape on for an alertdialog unless keyboardDismissDisabled says otherwise", () => {
    const onOpenChange = vi.fn();
    const mount = (locked?: boolean) => render(
      <Dialog defaultOpen onOpenChange={onOpenChange}><Dialog.Content title="Delete?" role="alertdialog" dismissable={false} keyboardDismissDisabled={locked} /></Dialog>,
    );
    const view = mount();
    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
    view.unmount();
    onOpenChange.mockClear();
    mount(true);
    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("[components.dialog.actions] lays the actions out in a wrapping row at the end, or stacked", () => {
    const actions = <><Button>One</Button><Button>Two</Button></>;
    const { unmount } = open({ title: "Title", actions });
    const row = screen.getByRole("button", { name: "One" }).parentElement!;
    expect(row.children).toHaveLength(2);
    const rowClass = row.className;
    unmount();
    open({ title: "Title", actions, actionsLayout: "stack" });
    expect(screen.getByRole("button", { name: "One" }).parentElement!.className).not.toBe(rowClass);
  });

  it("[components.dialog.close-button] shows a close icon button named from the locale's messages, and only when asked", () => {
    const { unmount } = open({ title: "Title" });
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    unmount();
    const view = render(<PaperProvider locale="ko"><Dialog defaultOpen><Dialog.Content title="제목" closeButton /></Dialog></PaperProvider>);
    expect(screen.getByRole("button", { name: "닫기" })).toBeTruthy();
    view.unmount();
    const onOpenChange = vi.fn();
    render(<Dialog open onOpenChange={onOpenChange}><Dialog.Content title="Title" closeButton /></Dialog>);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("[components.dialog.close-button] names the close button by closeLabel over the locale's message, in any locale", () => {
    const { unmount } = open({ title: "Title", closeButton: true, closeLabel: "Dismiss" });
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    unmount();
    render(<PaperProvider locale="ko"><Dialog defaultOpen><Dialog.Content title="제목" closeButton closeLabel="창 닫기" /></Dialog></PaperProvider>);
    expect(screen.getByRole("button", { name: "창 닫기" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "닫기" })).toBeNull();
  });

  it("[components.dialog.size] puts one width class on the dialog, small by default", () => {
    const { unmount } = open({ title: "Title" });
    expect(screen.getByRole("dialog").classList.contains(dialogSize.sm)).toBe(true);
    unmount();
    for (const size of ["md", "lg"] as const) {
      const view = open({ title: "Title", size });
      expect(screen.getByRole("dialog").classList.contains(dialogSize[size])).toBe(true);
      view.unmount();
    }
    expect(new Set(Object.values(dialogSize)).size).toBe(3);
  });

  it("[components.dialog.behavior] passes ref, native attributes, className and data-testid to the dialog", () => {
    const ref = createRef<HTMLDivElement>();
    open({ title: "Title", ref, className: "mine", "data-testid": "dialog", id: undefined } as Parameters<typeof Dialog.Content>[0]);
    const dialog = screen.getByRole("dialog");
    expect(ref.current).toBe(dialog);
    expect(dialog.classList.contains("mine")).toBe(true);
    expect(dialog.getAttribute("data-testid")).toBe("dialog");
  });

  it("[components.dialog.behavior] closes on Escape unless keyboardDismissDisabled, and takes initialFocusRef", () => {
    const onOpenChange = vi.fn();
    const Fixture = ({ keyboardDismissDisabled = false }: { keyboardDismissDisabled?: boolean }) => {
      const field = useRef<HTMLInputElement>(null);
      const [isOpen, setOpen] = useState(true);
      return (
        <Dialog open={isOpen} onOpenChange={(next) => { onOpenChange(next); setOpen(next); }}>
          <Dialog.Content title="Rename" keyboardDismissDisabled={keyboardDismissDisabled} initialFocusRef={field}>
            <button type="button">First</button>
            <input ref={field} aria-label="Name" />
          </Dialog.Content>
        </Dialog>
      );
    };
    const view = render(<Fixture keyboardDismissDisabled />);
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Name" }));
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(onOpenChange).not.toHaveBeenCalled();
    view.unmount();
    render(<Fixture />);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
