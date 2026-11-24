import { createRef } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FormField } from "../primitives/field/FormField";
import { Icon } from "../primitives/Icon";
import { iconSize } from "../primitives/Icon.css";
import { CONTROL_SIZES, STATUSES } from "../tokens";
import { controlSize } from "../primitives/control/Control.css";
import { Field } from "./Field";
import { fieldActionReach } from "./Field.css";

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("lang");
});

const wrapperOf = (label: string) => screen.getByLabelText(label).parentElement as HTMLElement;

describe("Field", () => {
  it("[atoms.contract.axes] sunken 표면과 leading/trailing adornment를 함께 렌더한다", () => {
    render(
      <Field
        fill="sunken"
        placeholder="작업 검색..."
        leading={<span>검색 아이콘</span>}
        trailing={<kbd>⌘ K</kbd>}
      />,
    );

    expect(screen.getByPlaceholderText("작업 검색...")).toBeTruthy();
    expect(screen.getByText("검색 아이콘")).toBeTruthy();
    expect(screen.getByText("⌘ K").tagName).toBe("KBD");
  });

  it("[atoms.field.neutral-status] 기본 면은 바닥이 정한다: 생략한 것과 fill을 고른 것이 다르고, 고른 면끼리도 다르다", () => {
    const { rerender } = render(<Field aria-label="field" />);
    const wrapper = () => screen.getByLabelText("field").parentElement!.className;
    const byDefault = wrapper();
    rerender(<Field aria-label="field" fill="raised" />);
    const raised = wrapper();
    expect(raised).not.toBe(byDefault);
    rerender(<Field aria-label="field" fill="sunken" />);
    expect(wrapper()).not.toBe(raised);
  });

  it("[atoms.field.neutral-status] status 를 생략하면 data-status 를 그리지 않는다", () => {
    render(<Field aria-label="neutral" />);
    const wrapper = screen.getByLabelText("neutral").parentElement as HTMLElement;
    expect(wrapper.hasAttribute("data-status")).toBe(false);
    expect(screen.getByLabelText("neutral").hasAttribute("aria-invalid")).toBe(false);
  });

  it("[atoms.field.neutral-status] status 를 주면 data-status 로 그리고, error 만 aria-invalid 를 건다", () => {
    for (const status of STATUSES) {
      const { unmount } = render(<Field aria-label={status} status={status} />);
      const input = screen.getByLabelText(status);
      expect(input.parentElement?.getAttribute("data-status"), status).toBe(status);
      expect(input.getAttribute("aria-invalid"), status).toBe(status === "error" ? "true" : null);
      unmount();
    }
  });

  it("[atoms.field.actions] clear tells onClear before it gives the focus back, so the input has the focus last", () => {
    const seen: (Element | null)[] = [];
    render(<Field aria-label="이름" clearable defaultValue="값" onClear={() => seen.push(document.activeElement)} />);
    const input = screen.getByLabelText("이름");
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(seen).toEqual([document.body]);
    expect(document.activeElement).toBe(input);
  });

  it("[atoms.field.actions] clear is a button named by clearLabel or the locale's word, that empties the value, tells onChange and onClear, and gives the focus back to the input", () => {
    const onClear = vi.fn();
    const onChange = vi.fn();
    const view = render(<Field aria-label="이름" clearable defaultValue="값" onClear={onClear} onChange={onChange} />);
    const input = screen.getByLabelText("이름") as HTMLInputElement;
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(input.value).toBe("");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(input);
    expect(screen.queryByRole("button")).toBeNull();

    view.rerender(<Field aria-label="이름" clearable clearLabel="비우기" defaultValue="값" key="named" />);
    expect(screen.getByRole("button", { name: "비우기" })).toBeTruthy();
    cleanup();
    document.documentElement.lang = "ko";
    render(<Field aria-label="이름" clearable defaultValue="값" />);
    expect(screen.getByRole("button", { name: "지우기" })).toBeTruthy();
  });

  it("[atoms.field.actions] shows clear only while there is a value and the Field can be used", () => {
    const view = render(<Field aria-label="empty" clearable value="" onChange={() => {}} />);
    expect(screen.queryByRole("button")).toBeNull();
    view.rerender(<Field aria-label="empty" clearable value="x" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Clear" })).toBeTruthy();
    view.rerender(<Field aria-label="empty" clearable disabled value="x" onChange={() => {}} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("[atoms.field.actions] hides clear again when a form reset empties an uncontrolled Field", () => {
    vi.useFakeTimers();
    render(<form aria-label="form"><Field aria-label="name" clearable name="a" /></form>);
    const input = screen.getByLabelText("name") as HTMLInputElement;
    expect(screen.queryByRole("button")).toBeNull();
    fireEvent.change(input, { target: { value: "hello" } });
    expect(screen.getByRole("button", { name: "Clear" })).toBeTruthy();
    act(() => (screen.getByRole("form") as HTMLFormElement).reset());
    act(() => vi.runAllTimers());
    expect(input.value).toBe("");
    expect(screen.queryByRole("button")).toBeNull();
    vi.useRealTimers();
  });

  it("[atoms.field.actions] does not offer clear on a read-only Field", () => {
    const view = render(<Field aria-label="ro" clearable readOnly defaultValue="x" />);
    expect(screen.queryByRole("button")).toBeNull();
    view.rerender(<Field aria-label="ro" clearable defaultValue="x" />);
    expect(screen.getByRole("button", { name: "Clear" })).toBeTruthy();
  });

  it("[atoms.field.actions] sends a press on its frame to the input but leaves links, buttons and inputs in the frame to take it themselves", () => {
    render(<Field aria-label="url" leading={<a href="#x" data-testid="link">docs</a>} trailing={<span data-testid="plain">.com</span>} />);
    const input = screen.getByLabelText("url");
    expect(fireEvent.mouseDown(screen.getByTestId("link"))).toBe(true);
    expect(document.activeElement).not.toBe(input);
    expect(fireEvent.mouseDown(screen.getByTestId("plain"))).toBe(false);
    expect(document.activeElement).toBe(input);
  });

  it("[atoms.field.actions] reveal is a toggle button with one constant name, whose state is aria-pressed, and it is disabled together with the Field", () => {
    const view = render(<Field aria-label="secret" type="password" showPasswordToggle defaultValue="s" />);
    const input = screen.getByLabelText("secret") as HTMLInputElement;
    const toggle = screen.getByRole("button", { name: "Show password" });
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(input.type).toBe("password");
    fireEvent.click(toggle);
    expect(input.type).toBe("text");
    expect(screen.getByRole("button", { name: "Show password" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(toggle);
    expect(input.type).toBe("password");

    view.rerender(<Field aria-label="secret" type="password" showPasswordToggle showPasswordLabel="보기" defaultValue="s" />);
    expect(screen.getByRole("button", { name: "보기" })).toBeTruthy();
    view.rerender(<Field aria-label="secret" type="password" showPasswordToggle disabled defaultValue="s" />);
    const off = screen.getByRole("button", { name: "Show password" }) as HTMLButtonElement;
    expect(off.disabled).toBe(true);
    expect(off.hasAttribute("data-disabled")).toBe(true);
    fireEvent.click(off);
    expect((screen.getByLabelText("secret") as HTMLInputElement).type).toBe("password");
    cleanup();
    render(<FormField label="Password" disabled><Field type="password" showPasswordToggle /></FormField>);
    expect((screen.getByRole("button", { name: "Show password" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("[atoms.field.actions] lets the action icons read the control's icon size, and an adornment's own size wins", () => {
    render(<Field aria-label="field" size="lg" clearable defaultValue="x" type="password" showPasswordToggle leading={<Icon size="label" data-testid="own"><path d="M1 1h2" /></Icon>} />);
    for (const button of screen.getAllByRole("button")) {
      const icon = button.querySelector("svg")!.classList;
      for (const name of Object.values(iconSize)) expect(icon.contains(name)).toBe(false);
    }
    expect(screen.getByTestId("own").classList.contains(iconSize.label)).toBe(true);
    expect(screen.getByLabelText("field").parentElement!.classList.contains(controlSize.lg)).toBe(true);
  });

  it("[atoms.field.actions] gives each action the hit area that follows its icon, and a native button of its own type", () => {
    for (const size of CONTROL_SIZES) {
      const { unmount } = render(<Field aria-label={size} size={size} clearable defaultValue="x" type="password" showPasswordToggle />);
      for (const action of screen.getAllByRole("button")) {
        expect(action.classList.contains(fieldActionReach), size).toBe(true);
        expect(action.getAttribute("type"), size).toBe("button");
      }
      unmount();
    }
  });

  it("[atoms.field.target] hands className, style and data-testid to the wrapper, and ref and native attributes to the input", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Field ref={ref} name="who" placeholder="이름" aria-label="who" className="mine" style={{ width: 240 }} data-testid="who" />);
    const input = screen.getByLabelText("who");
    const wrapper = screen.getByTestId("who");
    expect(ref.current).toBe(input);
    expect(input.getAttribute("name")).toBe("who");
    expect(input.hasAttribute("data-testid")).toBe(false);
    expect(wrapper).toBe(input.parentElement);
    expect(wrapper.classList.contains("mine")).toBe(true);
    expect(wrapper.style.width).toBe("240px");
  });

  it("[atoms.focus.ring] [primitives.state.emitters] shows the keyboard's focus on the wrapper and not on the input", () => {
    render(<Field aria-label="ring" />);
    const input = screen.getByLabelText("ring");
    const wrapper = wrapperOf("ring");
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => input.focus());
    expect(wrapper.getAttribute("data-focus-visible")).toBe("true");
    expect(wrapper.getAttribute("data-focused")).toBe("true");
    expect(input.hasAttribute("data-focus-visible")).toBe(false);
    expect(input.hasAttribute("data-focused")).toBe(false);
    act(() => input.blur());
    expect(wrapper.hasAttribute("data-focus-visible")).toBe(false);
    expect(wrapper.hasAttribute("data-focused")).toBe(false);
  });

  it("[atoms.focus.ring] leaves the caller's focus handlers running beside its own", () => {
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    render(<Field aria-label="handlers" onFocus={onFocus} onBlur={onBlur} />);
    const input = screen.getByLabelText("handlers");
    act(() => input.focus());
    act(() => input.blur());
    expect([onFocus.mock.calls.length, onBlur.mock.calls.length]).toEqual([1, 1]);
  });

  it("[atoms.field.frame] says disabled on the wrapper, which is where the stylesheet reads it", () => {
    render(<Field aria-label="off" disabled />);
    expect((screen.getByLabelText("off") as HTMLInputElement).disabled).toBe(true);
    expect(wrapperOf("off").hasAttribute("data-disabled")).toBe(true);
    cleanup();
    render(<Field aria-label="on" />);
    expect(wrapperOf("on").hasAttribute("data-disabled")).toBe(false);
  });
});
