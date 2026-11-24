import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PaperProvider } from "../theme/PaperProvider";
import { Toast, useToast, type ToastFunction, type ToastProps } from "./Toast";
import { toastPlacement, toastRegion } from "./Toast.css";

const announcer = vi.hoisted(() => ({ announce: vi.fn(), clearAnnouncer: vi.fn() }));
vi.mock("@react-aria/live-announcer", () => announcer);

beforeEach(() => {
  vi.useFakeTimers();
  announcer.announce.mockClear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

let api: ToastFunction;
function Grab() {
  const toast = useToast();
  useEffect(() => {
    api = toast;
  });
  return null;
}

const mount = (props: ToastProps = {}) => render(<Toast {...props}><Grab /></Toast>);
const fire = <T,>(run: () => T): T => {
  let result!: T;
  act(() => {
    result = run();
  });
  return result;
};
const settle = (ms: number) => {
  for (let left = ms; left > 0; left -= 50) act(() => void vi.advanceTimersByTime(Math.min(50, left)));
};
const shown = () => screen.queryAllByRole("button", { name: "Dismiss" }).length;

describe("Toast", () => {
  it("[components.toast.announce] announces each message politely, and an error assertively, with its tone word", () => {
    mount();
    fire(() => api("Saved"));
    expect(announcer.announce).toHaveBeenLastCalledWith("Saved", "polite", undefined);
    fire(() => api("Disk full", { tone: "error" }));
    expect(announcer.announce).toHaveBeenLastCalledWith("Error: Disk full", "assertive", undefined);
    fire(() => api("Synced", { tone: "success" }));
    expect(announcer.announce).toHaveBeenLastCalledWith("Success: Synced", "polite", undefined);
    expect(announcer.announce).toHaveBeenCalledTimes(3);
  });

  it("[components.toast.announce] is not a second live region: no status, alert or aria-live inside the stack", () => {
    mount();
    fire(() => api("Disk full", { tone: "error" }));
    const region = screen.getByRole("region");
    expect(region.querySelector('[role="status"], [role="alert"], [aria-live]')).toBeNull();
    expect(region.textContent).toContain("Error: Disk full");
  });

  it("[components.toast.announce] announces an update under the same id again", () => {
    mount();
    fire(() => api("Uploading", { id: "up" }));
    fire(() => api("Uploaded", { id: "up" }));
    expect(announcer.announce).toHaveBeenCalledTimes(2);
    expect(announcer.announce).toHaveBeenLastCalledWith("Uploaded", "polite", undefined);
    expect(shown()).toBe(1);
  });

  it("[components.toast.region] is a named region only while a toast is up, named from the messages and overridable", () => {
    const { unmount } = mount();
    expect(screen.queryByRole("region")).toBeNull();
    fire(() => api("Saved"));
    expect(screen.getByRole("region", { name: "Notifications" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeTruthy();
    unmount();
    render(<PaperProvider locale="ko"><Toast><Grab /></Toast></PaperProvider>);
    fire(() => api("저장했습니다"));
    expect(screen.getByRole("region", { name: "알림" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "닫기" })).toBeTruthy();
    cleanup();
    mount({ label: "Alerts", dismissLabel: "Close" });
    fire(() => api("Saved"));
    expect(screen.getByRole("region", { name: "Alerts" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
  });

  it("[components.toast.region] puts the stack at the chosen placement and gives className and attributes to it", () => {
    mount({ placement: "bottom", className: "mine", "data-testid": "stack" });
    fire(() => api("Saved"));
    const region = screen.getByTestId("stack");
    expect(region).toBe(screen.getByRole("region"));
    expect(region.className).toContain(toastRegion);
    expect(region.className).toContain(toastPlacement.bottom);
    expect(region.className).toContain("mine");
    cleanup();
    mount();
    fire(() => api("Saved"));
    expect(screen.getByRole("region").className).toContain(toastPlacement["bottom-end"]);
  });

  it("[components.toast.queue] dismisses itself after the duration, with an exit before it leaves the page", () => {
    mount({ duration: 1000 });
    fire(() => api("Saved"));
    const card = screen.getByRole("button", { name: "Dismiss" }).closest("[data-presence]")!;
    settle(950);
    expect(shown()).toBe(1);
    settle(50);
    expect(card.getAttribute("data-presence")).toBe("exiting");
    settle(200);
    expect(shown()).toBe(0);
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("[components.toast.queue] takes a duration per toast, and null keeps it until it is dismissed", () => {
    mount({ duration: 1000 });
    fire(() => api("Quick", { duration: 200 }));
    fire(() => api("Sticky", { duration: null }));
    settle(5000);
    expect(screen.queryByText("Quick")).toBeNull();
    expect(screen.getByText("Sticky")).toBeTruthy();
  });

  it("[components.toast.queue] keeps at most max toasts and evicts the oldest first", () => {
    mount({ max: 2, duration: null });
    fire(() => api("one"));
    fire(() => api("two"));
    fire(() => api("three"));
    settle(200);
    expect(screen.queryByText("one")).toBeNull();
    expect(screen.getByText("two")).toBeTruthy();
    expect(screen.getByText("three")).toBeTruthy();
  });

  it("[components.toast.queue] returns the id, replaces a toast given the same id, and dismisses by id, newest, or all", () => {
    mount({ duration: null });
    const first = fire(() => api("one"));
    const second = fire(() => api("two", { id: "fixed" }));
    expect(first).not.toBe(second);
    expect(second).toBe("fixed");
    fire(() => api("two again", { id: "fixed" }));
    expect(shown()).toBe(2);
    expect(screen.getByText("two again")).toBeTruthy();
    fire(() => api.dismiss(first));
    settle(200);
    expect(screen.queryByText("one")).toBeNull();
    fire(() => api("three"));
    fire(() => api.dismiss());
    settle(200);
    expect(screen.queryByText("three")).toBeNull();
    expect(screen.getByText("two again")).toBeTruthy();
    fire(() => api("four"));
    fire(() => api.clear());
    settle(200);
    expect(shown()).toBe(0);
  });

  it("[components.toast.queue] throws a clear error from useToast outside a Toast", () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Grab />)).toThrow(/useToast needs a <Toast>/);
    quiet.mockRestore();
  });

  it("[components.toast.pause] holds the timer while the pointer is over a toast, and resumes with what was left", () => {
    mount({ duration: 1000 });
    fire(() => api("Saved"));
    const card = screen.getByRole("button", { name: "Dismiss" }).closest("[data-presence]")!;
    settle(600);
    fireEvent.pointerEnter(card);
    settle(5000);
    expect(screen.getByText("Saved")).toBeTruthy();
    fireEvent.pointerLeave(card);
    settle(350);
    expect(card.getAttribute("data-presence")).toBe("entering");
    settle(50);
    expect(card.getAttribute("data-presence")).toBe("exiting");
  });

  it("[components.toast.pause] holds the timer while focus is inside, and again when it leaves", () => {
    mount({ duration: 1000 });
    fire(() => api("Saved"));
    const button = screen.getByRole("button", { name: "Dismiss" });
    const card = button.closest("[data-presence]")!;
    fireEvent.focus(button);
    settle(5000);
    expect(card.getAttribute("data-presence")).toBe("entering");
    fireEvent.blur(button);
    settle(1000);
    expect(card.getAttribute("data-presence")).toBe("exiting");
  });

  it("[components.toast.pause] holds the timer while the document is hidden", () => {
    mount({ duration: 1000 });
    fire(() => api("Saved"));
    const card = screen.getByRole("button", { name: "Dismiss" }).closest("[data-presence]")!;
    const visibility = vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    settle(5000);
    expect(card.getAttribute("data-presence")).toBe("entering");
    visibility.mockReturnValue("visible");
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    settle(1000);
    expect(card.getAttribute("data-presence")).toBe("exiting");
    visibility.mockRestore();
  });

  it("[components.toast.action] shows the action as a button that calls onSelect and dismisses the toast", () => {
    const onSelect = vi.fn();
    mount();
    fire(() => api("Deleted", { action: { label: "Undo", onSelect } }));
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    settle(200);
    expect(screen.queryByText("Deleted")).toBeNull();
  });

  it("[components.toast.action] does not time out a toast with an action unless it is given a duration", () => {
    mount({ duration: 1000 });
    fire(() => api("Deleted", { action: { label: "Undo", onSelect: () => {} } }));
    settle(60000);
    expect(screen.getByText("Deleted")).toBeTruthy();
    fire(() => api("Moved", { action: { label: "Undo", onSelect: () => {} }, duration: 500 }));
    settle(700);
    expect(screen.queryByText("Moved")).toBeNull();
  });

  it("[components.toast.dismiss] dismisses with Escape from inside a toast and with its dismiss button, and hands focus back", () => {
    const opener = document.createElement("button");
    document.body.append(opener);
    mount({ duration: null });
    fire(() => api("one"));
    const dismiss = screen.getByRole("button", { name: "Dismiss" });
    opener.focus();
    act(() => dismiss.focus());
    expect(document.activeElement).toBe(dismiss);
    fireEvent.keyDown(dismiss, { key: "Escape" });
    settle(200);
    expect(screen.queryByText("one")).toBeNull();
    expect(document.activeElement).toBe(opener);
    fire(() => api("two"));
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    settle(200);
    expect(screen.queryByText("two")).toBeNull();
    opener.remove();
  });

  it("[components.toast.dismiss] hands focus back when a toast leaves by itself or is pushed out past max", () => {
    const opener = document.createElement("button");
    document.body.append(opener);
    mount({ duration: null, max: 1 });
    fire(() => api("one"));
    opener.focus();
    act(() => screen.getByRole("button", { name: "Dismiss" }).focus());
    fire(() => api("two"));
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  it("[components.toast.dismiss] keeps the toast on any other key", () => {
    mount({ duration: null });
    fire(() => api("one"));
    fireEvent.keyDown(screen.getByRole("button", { name: "Dismiss" }), { key: "Enter" });
    settle(200);
    expect(screen.getByText("one")).toBeTruthy();
  });

  it("[components.toast.tone] marks a tone with a hidden glyph and its word, and none for neutral", () => {
    mount({ duration: null });
    fire(() => api("plain"));
    fire(() => api("worse", { tone: "warning" }));
    const [plain, warned] = screen.getAllByRole("button", { name: "Dismiss" }).map((button) => button.closest("[data-presence]")!);
    expect(plain!.querySelectorAll('svg[aria-hidden="true"]').length).toBe(1);
    expect(warned!.querySelectorAll('svg[aria-hidden="true"]').length).toBe(2);
    expect(warned!.textContent).toContain("Warning: worse");
    expect(plain!.textContent).toBe("plain");
  });
});
