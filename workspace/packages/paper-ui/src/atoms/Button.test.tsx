import { forwardRef, useState, type AnchorHTMLAttributes } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";

import { Draggable } from "../primitives/drag/Draggable";
import { Floating } from "../primitives/float/Floating";
import { FileTrigger } from "../primitives/press/FileTrigger";
import { Pressable } from "../primitives/press/Pressable";
import { Selectable } from "../primitives/select/Selectable";
import { SelectableGroup } from "../primitives/select/SelectableGroup";
import type { ControlFontSize } from "../tokens";
import { Icon } from "../primitives/Icon";
import { Button, type ButtonProps } from "./Button";
import { IconButton } from "./IconButton";
import { Link } from "./Link";
import { buttonAnchored } from "./Button.css";
import { controlSize } from "../primitives/control/Control.css";

const announcer = vi.hoisted(() => ({ announce: vi.fn(), clearAnnouncer: vi.fn() }));
vi.mock("@react-aria/live-announcer", () => announcer);

afterEach(() => announcer.announce.mockClear());

describe("Button · as", () => {
  it("[atoms.button.target] [atoms.contract.axes] 기본은 <button> 이고 type 이 붙는다", () => {
    render(<Button>저장</Button>);
    const el = screen.getByRole("button", { name: "저장" });
    expect(el.tagName).toBe("BUTTON");
    expect(el.getAttribute("type")).toBe("button");
  });

  it("[atoms.button.target] [atoms.button.as-link] as='a' 면 링크 하나만 그린다 — 안에 button 이 없다", () => {
    render(
      <Button as="a" href="/docs" shape="pill">
        문서 읽기
      </Button>,
    );
    const el = screen.getByRole("link", { name: "문서 읽기" });
    expect(el.tagName).toBe("A");
    expect(el.querySelector("button")).toBeNull();
    expect(el.hasAttribute("type")).toBe(false);
  });

  it("[atoms.button.target] [atoms.button.as-link] as='a' 의 disabled 는 aria-disabled 와 Tab 제외로 가고, disabled 속성은 없으며, click 은 이동도 onClick 도 일으키지 않는다", () => {
    const click = vi.fn();
    render(
      <Button as="a" href="/docs" disabled onClick={click}>
        문서 읽기
      </Button>,
    );
    const el = screen.getByRole("link", { name: "문서 읽기" });
    expect(el.getAttribute("aria-disabled")).toBe("true");
    expect(el.getAttribute("tabindex")).toBe("-1");
    expect(el.getAttribute("data-disabled")).toBe("true");
    expect(el.hasAttribute("disabled")).toBe(false);
    expect(fireEvent.click(el)).toBe(false);
    expect(click).not.toHaveBeenCalled();
  });

  it("[atoms.button.target] a disabled link-styled Button is aria-disabled and out of the Tab order, and the click does not reach the link", () => {
    const navigate = vi.fn();
    const Router = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement>>(function Router({ onClick, ...rest }, ref) {
      return <a ref={ref} href="/there" {...rest} onClick={(event) => { onClick?.(event); if (!event.defaultPrevented) { event.preventDefault(); navigate(); } }} />;
    });
    render(<><Button as={Router} disabled>이동</Button><Button as={Router}>열기</Button></>);
    const off = screen.getByRole("link", { name: "이동" });
    expect(off.getAttribute("aria-disabled")).toBe("true");
    expect(off.getAttribute("tabindex")).toBe("-1");
    expect(off.getAttribute("data-disabled")).toBe("true");
    expect(off.style.pointerEvents).toBe("");
    fireEvent.click(off);
    expect(navigate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("link", { name: "열기" }));
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it("[atoms.button.target] runs one press machinery over a Paper part: <Button as={Floating.Trigger}> opens its panel with one press and one click", () => {
    const click = vi.fn();
    render(
      <Floating>
        <Button as={Floating.Trigger} variant="hairline" onClick={click}>열기</Button>
        <Floating.Content aria-label="패널">내용</Floating.Content>
      </Floating>,
    );
    const trigger = screen.getByRole("button", { name: "열기" });
    expect(document.querySelectorAll("button")).toHaveLength(1);
    fireEvent.keyDown(trigger, { key: " " });
    expect(trigger.getAttribute("data-active")).toBe("true");
    fireEvent.keyUp(trigger, { key: " " });
    expect(click).toHaveBeenCalledTimes(1);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("dialog", { name: "패널" })).toBeTruthy();
  });

  it("[atoms.button.target] gives a Selectable the look of a Button, and the selection stays the Selectable's", () => {
    render(<Button as={Selectable} variant="ghost">완료 포함</Button>);
    const toggle = screen.getByRole("button", { name: "완료 포함" });
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(toggle.getAttribute("data-selected")).toBe("true");
  });

  it("[atoms.button.target] hands a controlled selection to the Selectable: the attributes follow the prop and a press asks for its opposite", () => {
    const change = vi.fn();
    const Controlled = () => {
      const [on, setOn] = useState(true);
      return <Button as={Selectable} variant="ghost" selected={on} onSelectedChange={(next) => { change(next); setOn(next); }}>완료 포함</Button>;
    };
    render(<Controlled />);
    const toggle = screen.getByRole("button", { name: "완료 포함" });
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(toggle.getAttribute("data-selected")).toBe("true");
    fireEvent.click(toggle);
    expect(change).toHaveBeenLastCalledWith(false);
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(toggle.hasAttribute("data-selected")).toBe(false);
    fireEvent.click(toggle);
    expect(change).toHaveBeenLastCalledWith(true);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(toggle.getAttribute("data-selected")).toBe("true");
  });

  it("[atoms.button.target] keeps a controlled Selectable where the parent holds it when the press is not taken up", () => {
    const change = vi.fn();
    render(<Button as={Selectable} variant="ghost" selected onSelectedChange={change}>고정</Button>);
    const toggle = screen.getByRole("button", { name: "고정" });
    fireEvent.click(toggle);
    expect(change).toHaveBeenCalledTimes(1);
    expect(change).toHaveBeenCalledWith(false);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(toggle.getAttribute("data-selected")).toBe("true");
  });

  it("[atoms.button.target] leaves a SelectableGroup item's selection to the group, whatever the Button is given", () => {
    render(
      <SelectableGroup selectionMode="single" aria-label="필터">
        <Button as={SelectableGroup.Item} value="a" variant="ghost" selected>가</Button>
      </SelectableGroup>,
    );
    const item = screen.getByRole("button", { name: "가" });
    expect(item.getAttribute("aria-pressed")).toBe("false");
    expect(item.hasAttribute("data-selected")).toBe(false);
  });

  it("[atoms.button.target] gives a SelectableGroup item the look of a Button", () => {
    render(
      <SelectableGroup selectionMode="single" aria-label="필터">
        <Button as={SelectableGroup.Item} value="a" variant="ghost">가</Button>
        <Button as={SelectableGroup.Item} value="b" variant="ghost">나</Button>
      </SelectableGroup>,
    );
    fireEvent.click(screen.getByRole("button", { name: "나" }));
    expect(screen.getByRole("button", { name: "나" }).getAttribute("data-selected")).toBe("true");
    expect(screen.getByRole("button", { name: "가" }).hasAttribute("data-selected")).toBe(false);
  });

  it("[atoms.button.target] renders as={Pressable} as the one Pressable, not a second one inside it", () => {
    render(<Button as={Pressable}>눌러</Button>);
    expect(document.querySelectorAll("button")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "눌러" }).getAttribute("type")).toBe("button");
  });

  it("[atoms.button.target] is a developer error for a Draggable.Handle to be given the look of a Button", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Draggable mode="transfer" activation="handle" getItems={() => []}>
        <Button as={Draggable.Handle} aria-label="끌기">끌기</Button>
      </Draggable>,
    );
    expect(error.mock.calls.flat().join(" ")).toContain("[paper-ui] A Button cannot be a Draggable.Handle");
    error.mockRestore();
  });
});

describe("Button · badge", () => {
  it("[atoms.button.badge] draws no badge, and does not anchor the button, for a value that shows nothing", () => {
    render(<><Button badge={false}>가</Button><Button badge={null}>나</Button><Button badge="">다</Button><Button badge={0}>라</Button></>);
    for (const name of ["가", "나", "다"]) {
      const el = screen.getByRole("button", { name });
      expect(el.querySelector("span")).toBeNull();
      expect(el.className.split(" ")).not.toContain(buttonAnchored);
    }
    const zero = screen.getByRole("button", { name: /라/ });
    expect(zero.textContent).toBe("라0");
    expect(zero.className.split(" ")).toContain(buttonAnchored);
  });
});

describe("Button · selected", () => {
  it("[atoms.button.selected] announces a selection with aria-pressed and marks it with data-selected, only on a Button that was given one", () => {
    render(
      <>
        <Button variant="ghost" selected>켜짐</Button>
        <Button variant="ghost" selected={false}>꺼짐</Button>
        <Button variant="ghost">없음</Button>
      </>,
    );
    const on = screen.getByRole("button", { name: "켜짐" });
    expect(on.getAttribute("aria-pressed")).toBe("true");
    expect(on.getAttribute("data-selected")).toBe("true");
    const off = screen.getByRole("button", { name: "꺼짐" });
    expect(off.getAttribute("aria-pressed")).toBe("false");
    expect(off.hasAttribute("data-selected")).toBe(false);
    const none = screen.getByRole("button", { name: "없음" });
    expect(none.hasAttribute("aria-pressed")).toBe(false);
    expect(none.hasAttribute("data-selected")).toBe(false);
  });

  it("[atoms.button.selected] says it in the one attribute its role takes", () => {
    render(
      <>
        <Button role="tab" variant="ghost" selected>탭</Button>
        <Button role="switch" variant="ghost" selected={false}>스위치</Button>
      </>,
    );
    const tab = screen.getByRole("tab", { name: "탭" });
    expect(tab.getAttribute("aria-selected")).toBe("true");
    expect(tab.getAttribute("data-selected")).toBe("true");
    expect(tab.hasAttribute("aria-pressed")).toBe(false);
    const toggle = screen.getByRole("switch", { name: "스위치" });
    expect(toggle.getAttribute("aria-checked")).toBe("false");
    expect(toggle.hasAttribute("aria-pressed")).toBe(false);
  });

  it("[atoms.button.selected] leaves a current item to aria-current, which the colour reads like a selection", () => {
    render(<Button variant="ghost" aria-current="page">현재</Button>);
    const el = screen.getByRole("button", { name: "현재" });
    expect(el.getAttribute("aria-current")).toBe("page");
    expect(el.hasAttribute("aria-pressed")).toBe(false);
  });

  it("[atoms.button.selected] says a selected link-styled Button with aria-current, never aria-pressed, which a link does not take", () => {
    render(<><Button as="a" href="/a" variant="ghost" selected>켜짐</Button><Button as="a" href="/b" variant="ghost" selected={false}>꺼짐</Button></>);
    const on = screen.getByRole("link", { name: "켜짐" });
    expect(on.getAttribute("aria-current")).toBe("page");
    expect(on.getAttribute("data-selected")).toBe("true");
    expect(on.hasAttribute("aria-pressed")).toBe(false);
    const off = screen.getByRole("link", { name: "꺼짐" });
    expect(off.hasAttribute("aria-current")).toBe(false);
    expect(off.hasAttribute("aria-pressed")).toBe(false);
  });

  it("[atoms.button.selected] reads an href as an anchor even when as is a component, and keeps aria-pressed without one", () => {
    const Router = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement> & { to?: string }>(function Router({ to, ...rest }, ref) {
      return <a ref={ref} href={to} {...rest} />;
    });
    render(<><Button as="a" href="/a" variant="ghost" selected>가</Button><Button as={Link} href="/b" variant="ghost" selected>나</Button><Button as={Router} to="/c" variant="ghost" selected>다</Button></>);
    for (const name of ["가", "나"]) {
      const el = screen.getByRole("link", { name });
      expect(el.getAttribute("aria-current")).toBe("page");
      expect(el.hasAttribute("aria-pressed")).toBe(false);
    }
    expect(screen.getByRole("link", { name: "다" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("[atoms.button.selected] takes a selection only with a variant that can show one", () => {
    expectTypeOf<ButtonProps["selected"]>().toEqualTypeOf<boolean | undefined>();
    const ok = (
      <>
        <Button variant="hairline" selected>가</Button>
        <Button variant="muted" selected={false}>나</Button>
      </>
    );
    // @ts-expect-error solid has no selected face
    const solid = <Button variant="solid" selected>다</Button>;
    // @ts-expect-error a selection needs the variant that shows it
    const bare = <Button selected>라</Button>;
    expect([ok, solid, bare]).toHaveLength(3);
  });
});

describe("Button · loading", () => {
  it("[atoms.button.loading] stays focusable and busy: aria-busy and aria-disabled, no native disabled, one decorative Spinner", () => {
    render(<Button loading>저장 중</Button>);
    const el = screen.getByRole("button", { name: /저장 중/ });
    expect((el as HTMLButtonElement).disabled).toBe(false);
    expect(el.getAttribute("aria-busy")).toBe("true");
    expect(el.getAttribute("aria-disabled")).toBe("true");
    expect(el.getAttribute("data-disabled")).toBe("true");
    act(() => el.focus());
    expect(document.activeElement).toBe(el);
    const spinners = el.querySelectorAll("[aria-hidden]");
    expect(spinners).toHaveLength(1);
    expect(spinners[0]!.getAttribute("aria-hidden")).toBe("true");
    expect(spinners[0]!.hasAttribute("role")).toBe(false);
  });

  it("[atoms.button.loading-width] [atoms.button.loading] keeps its name while it loads: the held label still names the button, and a given name wins", () => {
    const view = render(<Button>저장</Button>);
    const before = screen.getByRole("button").textContent;
    view.rerender(<Button loading>저장</Button>);
    const loading = screen.getByRole("button", { name: "저장" });
    expect(loading.textContent).toBe(before);
    expect(loading.getAttribute("aria-labelledby")).not.toBeNull();
    view.rerender(<Button loading aria-label="저장 요청">저장</Button>);
    expect(screen.getByRole("button", { name: "저장 요청" }).hasAttribute("aria-labelledby")).toBe(false);
    view.rerender(<Button>저장</Button>);
    expect(screen.getByRole("button").hasAttribute("aria-labelledby")).toBe(false);
  });

  it("[atoms.button.loading] ignores a press and does not submit its form", () => {
    const click = vi.fn();
    const submit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(<form onSubmit={submit}><Button loading type="submit" onClick={click}>제출</Button></form>);
    const el = screen.getByRole("button", { name: /제출/ });
    fireEvent.click(el);
    fireEvent.keyDown(el, { key: "Enter" });
    fireEvent.keyUp(el, { key: "Enter" });
    expect(click).not.toHaveBeenCalled();
    expect(submit).not.toHaveBeenCalled();
    expect(el.hasAttribute("data-active")).toBe(false);
  });

  it("[atoms.button.loading] keeps a link-styled Button in the Tab order and blocked while it loads", () => {
    render(<Button as="a" href="/docs" loading>저장 중</Button>);
    const el = screen.getByRole("link", { name: /저장 중/ });
    expect(el.getAttribute("aria-disabled")).toBe("true");
    expect(el.getAttribute("aria-busy")).toBe("true");
    expect(el.getAttribute("tabindex")).toBe("0");
  });

  it("[atoms.button.loading] is disabled for real when it is also disabled", () => {
    render(<Button loading disabled>저장 중</Button>);
    expect((screen.getByRole("button", { name: /저장 중/ }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("[atoms.button.loading] announces the loading label once when loading starts while the Button holds focus, and not otherwise", () => {
    const view = render(<><Button loadingLabel="저장하는 중">저장</Button><Button>다른 버튼</Button></>);
    const [first] = screen.getAllByRole("button");
    act(() => first!.focus());
    view.rerender(<><Button loading loadingLabel="저장하는 중">저장</Button><Button>다른 버튼</Button></>);
    expect(announcer.announce.mock.calls).toEqual([["저장하는 중", "polite", undefined]]);
    view.rerender(<><Button loading loadingLabel="저장하는 중">저장</Button><Button>다른 버튼</Button></>);
    expect(announcer.announce).toHaveBeenCalledTimes(1);

    announcer.announce.mockClear();
    const other = render(<Button>대기</Button>);
    other.rerender(<Button loading>대기</Button>);
    expect(announcer.announce).not.toHaveBeenCalled();
  });

  it("[atoms.button.loading] says the catalog's loading message when no label is given", () => {
    const view = render(<Button>저장</Button>);
    act(() => screen.getByRole("button").focus());
    view.rerender(<Button loading>저장</Button>);
    expect(announcer.announce.mock.calls[0]?.[0]).toBe("Loading");
  });
});

describe("Button · fontSize", () => {
  it("[atoms.contract.font-size] 글자를 바꿔도 geometry 는 고른 size 를 따른다", () => {
    render(<Button size="lg" fontSize="label">크게</Button>);
    const classes = screen.getByRole("button", { name: "크게" }).classList;
    expect(classes.contains(controlSize.lg)).toBe(true);
  });

  it("[atoms.contract.axes] takes only the roles a control box can hold", () => {
    expectTypeOf<ButtonProps["fontSize"]>().toEqualTypeOf<ControlFontSize | undefined>();
    // @ts-expect-error display does not fit a control box
    const tooBig = <Button fontSize="display">크게</Button>;
    expect(tooBig).toBeTruthy();
  });
});

describe("Button · FileTrigger", () => {
  it("[atoms.button.target] is dressed by Button and by IconButton and keeps the part's chooser: the same native button and hidden input, and the files reach onFiles", () => {
    const onFiles = vi.fn();
    const { container } = render(<>
      <Button as={FileTrigger} accept=".gcode" multiple onFiles={onFiles}>Upload</Button>
      <IconButton as={FileTrigger} aria-label="Upload file" onFiles={onFiles}><Icon><path d="M4 12h16" /></Icon></IconButton>
    </>);
    expect(screen.getAllByRole("button").map((button) => button.tagName)).toEqual(["BUTTON", "BUTTON"]);
    const inputs = container.querySelectorAll<HTMLInputElement>("input[type=file]");
    expect(inputs).toHaveLength(2);
    expect(inputs[0]!.accept).toBe(".gcode");
    expect(inputs[0]!.multiple).toBe(true);
    const file = new File(["g"], "a.gcode");
    Object.defineProperty(inputs[1]!, "files", { value: [file], configurable: true });
    fireEvent.change(inputs[1]!);
    expect(onFiles).toHaveBeenCalledWith([file]);
  });

  it("[atoms.button.target] opens the chooser once for one press, and a disabled Button opens nothing", () => {
    const open = vi.spyOn(HTMLInputElement.prototype, "click");
    const view = render(<Button as={FileTrigger}>Upload</Button>);
    fireEvent.click(screen.getByRole("button"));
    expect(open).toHaveBeenCalledTimes(1);
    view.rerender(<Button as={FileTrigger} disabled>Upload</Button>);
    fireEvent.click(screen.getByRole("button"));
    expect(open).toHaveBeenCalledTimes(1);
    open.mockRestore();
  });
});
