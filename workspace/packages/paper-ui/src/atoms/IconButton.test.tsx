import { createRef, forwardRef, type AnchorHTMLAttributes } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { controlIconSize, controlSize } from "../primitives/control/Control.css";
import { Floating } from "../primitives/float/Floating";
import { Icon } from "../primitives/Icon";
import { CONTROL_ICON, tokens } from "../tokens";
import { IconButton, type IconButtonProps } from "./IconButton";

afterEach(cleanup);

const glyph = <Icon><path d="M4 12h16" /></Icon>;

describe("IconButton", () => {
  it("[atoms.icon-button.axes] [atoms.contract.axes] opens exactly the axes of a square: as, accent, variant, selected, size, shape, disabled, iconSize", () => {
    // @ts-expect-error a square has no room for a spinner
    const loading = <IconButton aria-label="저장" loading>{glyph}</IconButton>;
    // @ts-expect-error a square is as wide as it is tall
    const full = <IconButton aria-label="저장" fullWidth>{glyph}</IconButton>;
    // @ts-expect-error the label is an icon, not a text role
    const font = <IconButton aria-label="저장" fontSize="label">{glyph}</IconButton>;
    // @ts-expect-error the name is the one thing an icon cannot say
    const nameless = <IconButton>{glyph}</IconButton>;
    // @ts-expect-error selected needs a variant that has a selected look
    const solid = <IconButton aria-label="저장" selected>{glyph}</IconButton>;
    const ok = <IconButton aria-label="저장" accent="error" variant="hairline" size="sm" shape="pill" disabled iconSize="caption">{glyph}</IconButton>;
    expect([loading, full, font, nameless, solid, ok]).toHaveLength(6);
  });

  it("[atoms.button.badge] holds its badge inside the one element, and the name stays the label's", () => {
    render(<IconButton aria-label="알림 3개" badge={<span data-testid="count">3</span>}>{glyph}</IconButton>);
    const button = screen.getByRole("button", { name: "알림 3개" });
    expect(button.contains(screen.getByTestId("count"))).toBe(true);
    expect(button.children).toHaveLength(2);
  });

  it("[atoms.icon-button.axes] forwards a ref to the button and renders the one element", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<IconButton ref={ref} aria-label="추가">{glyph}</IconButton>);
    expect(ref.current).toBe(screen.getByRole("button", { name: "추가" }));
    expect(ref.current?.type).toBe("button");
    expect(document.querySelectorAll("button")).toHaveLength(1);
  });

  it("[atoms.icon-button.axes] takes `as`, as a Button does", () => {
    const Router = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement>>(function Router(props, ref) { return <a ref={ref} href="/there" {...props} />; });
    render(<><IconButton as="a" href="/docs" aria-label="문서">{glyph}</IconButton><IconButton as={Router} aria-label="이동">{glyph}</IconButton></>);
    expect(screen.getByRole("link", { name: "문서" }).hasAttribute("type")).toBe(false);
    expect(screen.getByRole("link", { name: "이동" }).getAttribute("href")).toBe("/there");
  });

  it("[atoms.icon-button.axes] [foundations.shape.geometry-entry] takes the control's size on the button, and an iconSize beside it, so the Icon inside only reads them", () => {
    render(
      <>
        <IconButton aria-label="lg" size="lg">{glyph}</IconButton>
        <IconButton aria-label="forced" size="lg" iconSize="label">{glyph}</IconButton>
      </>,
    );
    const button = (name: string) => screen.getByRole("button", { name }).classList;
    expect(button("lg").contains(controlSize.lg)).toBe(true);
    expect(button("lg").contains(controlIconSize.label)).toBe(false);
    expect(button("forced").contains(controlIconSize.label)).toBe(true);
    expect(CONTROL_ICON).toEqual({ xs: "caption", sm: "caption", md: "body", lg: "subheading", xl: "subheading" });
    expect(tokens.shape.control.icon.sm).not.toBe(tokens.shape.control.icon.lg);
  });

  it("[atoms.icon-button.axes] press and disabled work as a Button's do", () => {
    const click = vi.fn();
    const view = render(<IconButton aria-label="추가" onClick={click}>{glyph}</IconButton>);
    fireEvent.click(screen.getByRole("button", { name: "추가" }));
    expect(click).toHaveBeenCalledTimes(1);
    view.rerender(<IconButton aria-label="추가" onClick={click} disabled>{glyph}</IconButton>);
    expect((screen.getByRole("button", { name: "추가" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("[atoms.icon-button.axes] takes the look of a Paper part like a Button", () => {
    render(
      <Floating>
        <IconButton as={Floating.Trigger} aria-label="메뉴">{glyph}</IconButton>
        <Floating.Content aria-label="패널">내용</Floating.Content>
      </Floating>,
    );
    fireEvent.click(screen.getByRole("button", { name: "메뉴" }));
    expect(screen.getByRole("dialog", { name: "패널" })).toBeTruthy();
  });

  it("[atoms.icon-button.axes] asks for a name and for one Icon, which the types enforce", () => {
    const glyph = <Icon><path d="M2 2h4" /></Icon>;
    // @ts-expect-error an icon-only button has no text to name it, so aria-label is required
    render(<IconButton>{glyph}</IconButton>);
    // @ts-expect-error the label is one Icon, not a list
    render(<IconButton aria-label="Two">{[glyph, glyph]}</IconButton>);
    // @ts-expect-error loading belongs to the text Button
    render(<IconButton aria-label="Busy" loading>{glyph}</IconButton>);
    render(<IconButton aria-label="Named">{glyph}</IconButton>);
    expect(screen.getByRole("button", { name: "Named" })).toBeTruthy();
  });

  it("[atoms.icon-button.axes] sets iconSize on the button for the Icon inside to read, over the size its control would give", () => {
    render(<IconButton aria-label="Large glyph" size="sm" iconSize="subheading"><Icon><path d="M2 2h4" /></Icon></IconButton>);
    expect(screen.getByRole("button", { name: "Large glyph" }).classList.contains(controlIconSize.subheading)).toBe(true);
  });

  it("[atoms.icon-button.selected] announces a selection with aria-pressed and data-selected on hairline, ghost and muted, as a Button does", () => {
    render(
      <>
        <IconButton aria-label="켜짐" variant="ghost" selected>{glyph}</IconButton>
        <IconButton aria-label="꺼짐" variant="muted" selected={false}>{glyph}</IconButton>
        <IconButton aria-label="없음" variant="hairline">{glyph}</IconButton>
      </>,
    );
    const on = screen.getByRole("button", { name: "켜짐" });
    expect(on.getAttribute("aria-pressed")).toBe("true");
    expect(on.getAttribute("data-selected")).toBe("true");
    const off = screen.getByRole("button", { name: "꺼짐" });
    expect(off.getAttribute("aria-pressed")).toBe("false");
    expect(off.hasAttribute("data-selected")).toBe(false);
    expect(screen.getByRole("button", { name: "없음" }).hasAttribute("aria-pressed")).toBe(false);
  });

  it("[atoms.icon-button.name] takes its name from aria-label or from aria-labelledby, one or the other", () => {
    // @ts-expect-error one name or the other, not both
    const both = <IconButton aria-label="저장" aria-labelledby="title">{glyph}</IconButton>;
    expect(both).toBeTruthy();
    render(<><span id="title">알림 열기</span><IconButton aria-labelledby="title">{glyph}</IconButton></>);
    expect(screen.getByRole("button", { name: "알림 열기" })).toBeTruthy();
  });

  it("[atoms.icon-button.name] [atoms.names.dev-warning] warns once per mount in development when it has no name, and not when it has one", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const view = render(<IconButton {...({ children: glyph } as unknown as IconButtonProps)} />);
      view.rerender(<IconButton {...({ children: glyph, title: "again" } as unknown as IconButtonProps)} />);
      expect(error).toHaveBeenCalledTimes(1);
      expect(String(error.mock.calls[0]?.[0])).toContain("[paper-ui] IconButton needs an accessible name");
      view.unmount();
      error.mockClear();
      render(<IconButton aria-label="저장">{glyph}</IconButton>);
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
    }
  });
});
