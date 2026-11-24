import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRef } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { STATUSES } from "../tokens";
import { Textarea } from "./Textarea";

afterEach(cleanup);

describe("Textarea", () => {
  it("[atoms.field.neutral-status] status 를 생략하면 data-status 를 그리지 않는다", () => {
    render(<Textarea aria-label="neutral" />);
    const textarea = screen.getByLabelText("neutral");
    expect(textarea.hasAttribute("data-status")).toBe(false);
    expect(textarea.hasAttribute("aria-invalid")).toBe(false);
  });

  it("[atoms.field.neutral-status] status 를 주면 data-status 로 그리고, error 만 aria-invalid 를 건다", () => {
    for (const status of STATUSES) {
      const { unmount } = render(<Textarea aria-label={status} status={status} />);
      const textarea = screen.getByLabelText(status);
      expect(textarea.getAttribute("data-status"), status).toBe(status);
      expect(textarea.getAttribute("aria-invalid"), status).toBe(status === "error" ? "true" : null);
      unmount();
    }
  });

  it("[atoms.textarea.rows] [atoms.contract.axes] shows four rows unless rows says otherwise, and keeps the caller's other attributes", () => {
    const ref = createRef<HTMLTextAreaElement>();
    const view = render(<Textarea ref={ref} aria-label="rows" name="memo" />);
    const textarea = screen.getByLabelText("rows") as HTMLTextAreaElement;
    expect(textarea.rows).toBe(4);
    expect(ref.current).toBe(textarea);
    expect(textarea.getAttribute("name")).toBe("memo");
    view.rerender(<Textarea aria-label="rows" rows={1} />);
    expect(textarea.rows).toBe(1);
  });

  it("[atoms.textarea.rows] takes its face from the fill prop, and from its ground when it is given none", () => {
    const { rerender } = render(<Textarea aria-label="face" />);
    const byDefault = screen.getByLabelText("face").className;
    rerender(<Textarea aria-label="face" fill="sunken" />);
    const sunken = screen.getByLabelText("face").className;
    expect(sunken).not.toBe(byDefault);
    rerender(<Textarea aria-label="face" fill="raised" />);
    expect(screen.getByLabelText("face").className).not.toBe(sunken);
    expect(screen.getByLabelText("face").className).not.toBe(byDefault);
  });

  it("[atoms.textarea.rows] stands on its own stylesheet: no import from Field, and no height floor of its own", () => {
    const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "Textarea.css.ts"), "utf8");
    const component = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "Textarea.tsx"), "utf8");
    expect(`${source}${component}`).not.toMatch(/Field\.css/);
    expect(source).not.toMatch(/minHeight|min-height/);
  });

  it("[atoms.focus.ring] [primitives.state.emitters] is its own frame: the keyboard's focus lands on the textarea, and its handlers still run", () => {
    const onFocus = vi.fn();
    render(<Textarea aria-label="ring" onFocus={onFocus} />);
    const textarea = screen.getByLabelText("ring");
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => textarea.focus());
    expect(textarea.getAttribute("data-focus-visible")).toBe("true");
    expect(textarea.getAttribute("data-focused")).toBe("true");
    expect(onFocus).toHaveBeenCalledTimes(1);
    act(() => textarea.blur());
    expect(textarea.hasAttribute("data-focus-visible")).toBe(false);
    expect(textarea.hasAttribute("data-focused")).toBe(false);
  });

  it("[atoms.field.frame] says disabled on itself, which is where the stylesheet reads it", () => {
    render(<Textarea aria-label="off" disabled />);
    expect(screen.getByLabelText("off").hasAttribute("data-disabled")).toBe(true);
  });

  it("[atoms.textarea.rows] takes no pill shape", () => {
    // @ts-expect-error a multi-line control has no half-height corner
    const pill = <Textarea shape="pill" />;
    expect(pill).toBeTruthy();
  });

  describe("autosize", () => {
    const LINE = 20;
    const heights = (rows: number) => {
      vi.spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get").mockImplementation(function (this: HTMLTextAreaElement) {
        return Math.max(this.value.split("\n").length, this.style.height === "auto" ? this.rows : 0) * LINE + rows;
      });
    };
    afterEach(() => vi.restoreAllMocks());

    it("[atoms.textarea.autosize] takes the height of its content on mount, never less than rows, and stays as it was when autosize is off", () => {
      heights(0);
      const { rerender } = render(<Textarea aria-label="auto" autosize rows={2} defaultValue={"a\nb\nc\nd"} />);
      const textarea = screen.getByLabelText("auto") as HTMLTextAreaElement;
      expect(textarea.style.height).toBe("80px");
      rerender(<Textarea aria-label="auto" autosize rows={6} defaultValue={"a\nb\nc\nd"} />);
      expect(textarea.style.height).toBe("120px");
      rerender(<Textarea aria-label="auto" rows={6} defaultValue={"a\nb\nc\nd"} />);
      expect(textarea.style.height).toBe("");
      const plain = render(<Textarea aria-label="plain" />);
      expect((plain.getByLabelText("plain") as HTMLTextAreaElement).style.height).toBe("");
    });

    it("[atoms.textarea.autosize] leaves a height the caller or a drag set alone while autosize has never been on, and clears its own once it goes off", () => {
      heights(0);
      const { rerender } = render(<Textarea aria-label="plain" value="a" onChange={() => {}} style={{ height: 150 }} />);
      const textarea = screen.getByLabelText("plain") as HTMLTextAreaElement;
      textarea.style.height = "222px";
      rerender(<Textarea aria-label="plain" value={"a\nb"} onChange={() => {}} style={{ height: 150 }} />);
      expect(textarea.style.height).toBe("222px");
      rerender(<Textarea aria-label="plain" autosize value={"a\nb"} onChange={() => {}} />);
      expect(textarea.style.height).not.toBe("222px");
      rerender(<Textarea aria-label="plain" value={"a\nb"} onChange={() => {}} />);
      expect(textarea.style.height).toBe("");
    });

    it("[atoms.textarea.autosize] grows and shrinks as it is typed in, and still calls the caller's onInput", () => {
      heights(0);
      const onInput = vi.fn();
      render(<Textarea aria-label="typed" autosize rows={1} onInput={onInput} />);
      const textarea = screen.getByLabelText("typed") as HTMLTextAreaElement;
      expect(textarea.style.height).toBe("20px");
      fireEvent.input(textarea, { target: { value: "1\n2\n3" } });
      expect(textarea.style.height).toBe("60px");
      fireEvent.input(textarea, { target: { value: "1" } });
      expect(textarea.style.height).toBe("20px");
      expect(onInput).toHaveBeenCalledTimes(2);
    });

    it("[atoms.textarea.autosize] follows a controlled value that the caller changes, with no event from the textarea", () => {
      heights(0);
      const { rerender } = render(<Textarea aria-label="controlled" autosize rows={1} value="one" onChange={() => {}} />);
      const textarea = screen.getByLabelText("controlled") as HTMLTextAreaElement;
      expect(textarea.style.height).toBe("20px");
      rerender(<Textarea aria-label="controlled" autosize rows={1} value={"one\ntwo\nthree\nfour"} onChange={() => {}} />);
      expect(textarea.style.height).toBe("80px");
      rerender(<Textarea aria-label="controlled" autosize rows={1} value="" onChange={() => {}} />);
      expect(textarea.style.height).toBe("20px");
    });

    it("[atoms.textarea.autosize] counts a border-box frame's borders and fits again when the fonts finish loading, its width changes or its form resets", () => {
      heights(0);
      const fonts = new EventTarget() as EventTarget & { ready: Promise<void> };
      fonts.ready = new Promise(() => {});
      Object.defineProperty(document, "fonts", { configurable: true, value: fonts });
      const observers: Array<() => void> = [];
      vi.stubGlobal("ResizeObserver", class { constructor(callback: () => void) { observers.push(callback); } observe() {} disconnect() {} });
      vi.spyOn(window, "getComputedStyle").mockReturnValue({ boxSizing: "border-box", borderTopWidth: "1px", borderBottomWidth: "1px" } as CSSStyleDeclaration);
      const view = render(<form><Textarea aria-label="frame" autosize rows={1} defaultValue="a" /></form>);
      const textarea = screen.getByLabelText("frame") as HTMLTextAreaElement;
      expect(textarea.style.height).toBe("22px");
      textarea.value = "a\nb";
      act(() => { fonts.dispatchEvent(new Event("loadingdone")); });
      expect(textarea.style.height).toBe("42px");
      textarea.value = "a\nb\nc";
      let width = 0;
      vi.spyOn(textarea, "clientWidth", "get").mockImplementation(() => width);
      act(() => { observers.forEach((notify) => notify()); });
      expect(textarea.style.height).toBe("42px");
      width = 80;
      act(() => { observers.forEach((notify) => notify()); });
      expect(textarea.style.height).toBe("62px");
      textarea.value = "a";
      vi.useFakeTimers();
      act(() => { view.container.querySelector("form")!.dispatchEvent(new Event("reset")); vi.runAllTimers(); });
      vi.useRealTimers();
      expect(textarea.style.height).toBe("22px");
      view.unmount();
      Reflect.deleteProperty(document, "fonts");
      vi.unstubAllGlobals();
    });

    it("[atoms.textarea.autosize] takes no vertical resize handle, and keeps the ref and the caller's style", () => {
      heights(0);
      const ref = createRef<HTMLTextAreaElement>();
      render(<Textarea ref={ref} aria-label="ref" autosize style={{ maxHeight: 100 }} />);
      expect(ref.current).toBe(screen.getByLabelText("ref"));
      expect(ref.current!.style.maxHeight).toBe("100px");
      const plain = render(<Textarea aria-label="plain" />);
      expect(plain.getByLabelText("plain").className).not.toBe(ref.current!.className);
    });
  });
});
