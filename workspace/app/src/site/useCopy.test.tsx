import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useCopy } from "./useCopy";

const Probe = () => {
  const [copied, copy] = useCopy("pnpm add x");
  return <button onClick={copy}>{copied ? "copied" : "copy"}</button>;
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("navigator", { clipboard: { writeText: vi.fn(() => Promise.resolve()) } });
});
afterEach(() => vi.useRealTimers());

describe("useCopy", () => {
  it("writes the text, reports it copied and resets after about a second", async () => {
    render(<Probe />);
    fireEvent.click(screen.getByText("copy"));
    await act(async () => {});
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("pnpm add x");
    expect(screen.getByText("copied")).toBeTruthy();
    act(() => void vi.advanceTimersByTime(1300));
    expect(screen.getByText("copy")).toBeTruthy();
  });
});
