import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "../atoms/Button";
import { Dialog } from "../components/Dialog";
import { PaperProvider } from "../theme/PaperProvider";
import { ConfirmDialog, type ConfirmDialogProps } from "./ConfirmDialog";

afterEach(cleanup);

const deferred = () => {
  let resolve!: (value?: unknown) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
};

const shown = (props: Partial<ConfirmDialogProps> = {}) =>
  render(<ConfirmDialog defaultOpen title="Delete the entry?" data-testid="confirm" {...props} />);

describe("ConfirmDialog", () => {
  it("[molecules.confirm-dialog.focus] a default dialog is role dialog and starts on the confirm button", () => {
    shown();
    expect(screen.getByRole("dialog", { name: "Delete the entry?" })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Confirm" }));
  });

  it("[molecules.confirm-dialog.focus] a danger dialog is role alertdialog and starts on cancel", () => {
    shown({ tone: "danger" });
    expect(screen.getByRole("alertdialog", { name: "Delete the entry?" })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" }));
  });

  it("[molecules.confirm-dialog.tone] the confirm button is a solid primary, or a solid error when danger, and cancel is not solid", () => {
    const { unmount } = shown();
    const primary = screen.getByRole("button", { name: "Confirm" }).className;
    const cancel = screen.getByRole("button", { name: "Cancel" }).className;
    unmount();
    shown({ tone: "danger" });
    const danger = screen.getByRole("button", { name: "Confirm" }).className;
    expect(danger).not.toBe(primary);
    expect(screen.getByRole("button", { name: "Cancel" }).className).toBe(cancel);
    expect(cancel).not.toBe(primary);
  });

  it("[molecules.confirm-dialog.labels] speaks Confirm and Cancel, in Korean under ko, and the labels replace them", () => {
    const { unmount } = shown();
    expect(screen.getByRole("button", { name: "Confirm" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeTruthy();
    unmount();
    const korean = render(<PaperProvider storageKey={null} locale="ko"><ConfirmDialog defaultOpen title="삭제할까요?" /></PaperProvider>);
    expect(screen.getByRole("button", { name: "확인" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "취소" })).toBeTruthy();
    korean.unmount();
    shown({ confirmLabel: "Delete", cancelLabel: "Keep" });
    expect(screen.getByRole("button", { name: "Delete" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Keep" })).toBeTruthy();
  });

  it("[molecules.confirm-dialog.labels] names the dialog by the title and describes it by the description", () => {
    shown({ description: "This cannot be undone." });
    const dialog = screen.getByRole("dialog");
    expect(dialog.getAttribute("aria-labelledby")).toBeTruthy();
    expect(dialog.getAttribute("aria-describedby")).toBeTruthy();
    expect(screen.getByRole("dialog", { description: "This cannot be undone." })).toBe(dialog);
  });

  it("[molecules.confirm-dialog.labels] ref and data-testid reach the dialog element itself", () => {
    const ref = createRef<HTMLDivElement>();
    shown({ ref } as Partial<ConfirmDialogProps>);
    expect(screen.getByTestId("confirm")).toBe(screen.getByRole("dialog"));
    const second = createRef<HTMLDivElement>();
    cleanup();
    render(<ConfirmDialog ref={second} defaultOpen title="Sure?" />);
    expect(second.current).toBe(screen.getByRole("dialog"));
  });

  it("[molecules.confirm-dialog.pending] a synchronous onConfirm closes the dialog through onOpenChange", () => {
    const onConfirm = vi.fn();
    const onOpenChange = vi.fn();
    shown({ onConfirm, onOpenChange });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("[molecules.confirm-dialog.pending] cancel closes without running onConfirm", () => {
    const onConfirm = vi.fn();
    const onOpenChange = vi.fn();
    shown({ onConfirm, onOpenChange });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("[molecules.confirm-dialog.pending] a promise keeps it open and locked until it settles, then closes", async () => {
    const work = deferred();
    const onOpenChange = vi.fn();
    shown({ onConfirm: () => work.promise, onOpenChange });
    const confirm = screen.getByRole("button", { name: "Confirm" });
    fireEvent.click(confirm);
    expect(confirm.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByRole("button", { name: "Cancel" }).hasAttribute("disabled")).toBe(true);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeTruthy();
    await act(async () => work.resolve());
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("[molecules.confirm-dialog.pending] a second press while pending does not run onConfirm again", async () => {
    const work = deferred();
    const onConfirm = vi.fn(() => work.promise);
    shown({ onConfirm });
    const confirm = screen.getByRole("button", { name: "Confirm" });
    fireEvent.click(confirm);
    fireEvent.click(confirm);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await act(async () => work.resolve());
  });

  it("[molecules.confirm-dialog.pending] settling after the dialog is gone calls no state setter and no onOpenChange", async () => {
    const work = deferred();
    const onOpenChange = vi.fn();
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { unmount } = shown({ onConfirm: () => work.promise, onOpenChange });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    unmount();
    await act(async () => work.resolve());
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("[molecules.confirm-dialog.failure] a rejection stays open, ends the pending state and shows the default text in an alert", async () => {
    const work = deferred();
    const onOpenChange = vi.fn();
    shown({ onConfirm: () => work.promise, onOpenChange });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await act(async () => work.reject(new Error("nope")));
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("Something went wrong. Try again.");
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Cancel" }).hasAttribute("disabled")).toBe(false);
  });

  it("[molecules.confirm-dialog.failure] errorText is a node or a function of the error, and a synchronous throw fails too", async () => {
    const { unmount } = shown({ onConfirm: () => Promise.reject(new Error("quota")), errorText: (error) => `Failed: ${(error as Error).message}` });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Failed: quota"));
    unmount();
    shown({ onConfirm: () => { throw new Error("sync"); }, errorText: "Custom text" });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(screen.getByRole("alert").textContent).toContain("Custom text");
  });

  it("[molecules.confirm-dialog.failure] the next confirm clears the failure, and a retry that works closes the dialog", async () => {
    const attempts = [deferred(), deferred()];
    let call = 0;
    shown({ onConfirm: () => attempts[call++]!.promise });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await act(async () => attempts[0]!.reject(new Error("first")));
    expect(screen.getByRole("alert")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(screen.queryByRole("alert")).toBeNull();
    await act(async () => attempts[1]!.resolve());
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("[molecules.confirm-dialog.failure] reopening after a failure shows no old error", async () => {
    const work = deferred();
    render(<ConfirmDialog title="Sure?" onConfirm={() => work.promise} trigger={<Button as={Dialog.Trigger}>Open</Button>} />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await act(async () => work.reject(new Error("x")));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("[molecules.confirm-dialog.labels] is controlled by open and onOpenChange", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<ConfirmDialog open title="Sure?" onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("dialog")).toBeTruthy();
    rerender(<ConfirmDialog open={false} title="Sure?" onOpenChange={onOpenChange} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("[molecules.confirm-dialog.pending] a parent that closes it while it waits gets no second onOpenChange and no stale state on reopen", async () => {
    const onOpenChange = vi.fn();
    const first = deferred();
    const second = deferred();
    const works = [first, second];
    let call = 0;
    const view = (open: boolean) => <ConfirmDialog open={open} title="Sure?" onOpenChange={onOpenChange} onConfirm={() => works[call++]!.promise} />;
    const { rerender } = render(view(true));
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    rerender(view(false));
    await act(async () => first.resolve());
    expect(onOpenChange).not.toHaveBeenCalled();
    rerender(view(true));
    expect(screen.getByRole("button", { name: "Confirm" }).hasAttribute("aria-busy")).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    rerender(view(false));
    await act(async () => second.reject(new Error("late")));
    rerender(view(true));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("[molecules.confirm-dialog.labels] renders its children as a body under the description", () => {
    shown({ description: "Described.", children: <p>Body text</p> });
    const dialog = screen.getByRole("dialog");
    expect(dialog.textContent).toContain("Body text");
  });
});
