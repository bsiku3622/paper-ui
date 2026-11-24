import { createRef, forwardRef, type AnchorHTMLAttributes } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, expectTypeOf, it, vi } from "vitest";

import { bareButton } from "../primitives/bare-button.css";
import { LINK_UNDERLINES } from "../tokens";
import { Button } from "./Button";
import { Link, type LinkProps } from "./Link";
import { Text } from "../primitives/Text";
import { linkUnderline } from "./Link.css";

const Router = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }>(function Router({ to, ...rest }, ref) {
  return <a ref={ref} href={to} {...rest} />;
});

describe("Link", () => {
  it("[atoms.link.underline] [atoms.contract.axes] underlines at rest by default and only on hover when asked", () => {
    expect(Object.keys(linkUnderline)).toEqual([...LINK_UNDERLINES]);
    render(<><Link href="#a">기본</Link><Link href="#b" underline="hover">호버</Link></>);
    const always = screen.getByRole("link", { name: "기본" }).className.split(" ");
    const hover = screen.getByRole("link", { name: "호버" }).className.split(" ");
    expect(always).toContain(linkUnderline.always);
    expect(always).not.toContain(linkUnderline.hover);
    expect(hover).toContain(linkUnderline.hover);
    expect(hover).not.toContain(linkUnderline.always);
    expectTypeOf<LinkProps["underline"]>().toEqualTypeOf<"always" | "hover" | undefined>();
  });

  it("[atoms.link.target] draws one tag: an <a> by default, and the router's own link when `as` names it, with that link's props", () => {
    const ref = createRef<HTMLAnchorElement>();
    render(<><Link ref={ref} href="/docs">문서</Link><Link as={Router} to="/demo" underline="hover">데모</Link></>);
    expect(screen.getByRole("link", { name: "문서" }).tagName).toBe("A");
    expect(ref.current).toBe(screen.getByRole("link", { name: "문서" }));
    const routed = screen.getByRole("link", { name: "데모" });
    expect(routed.getAttribute("href")).toBe("/demo");
    expect(document.querySelectorAll("a")).toHaveLength(2);
    // @ts-expect-error the router link needs its `to`
    const missing = <Link as={Router}>길</Link>;
    expect(missing).toBeTruthy();
  });

  it("[atoms.link.target] as a button, carries the button reset and type=button, which a caller may still set; only a button does", () => {
    render(<><Link as="button" data-testid="plain">버튼</Link><Link as="button" type="submit" data-testid="submit">제출</Link><Link href="#a" data-testid="anchor">링크</Link></>);
    expect(screen.getByTestId("plain").getAttribute("type")).toBe("button");
    expect(screen.getByTestId("plain").className.split(" ")).toContain(bareButton);
    expect(screen.getByTestId("submit").getAttribute("type")).toBe("submit");
    expect(screen.getByTestId("anchor").hasAttribute("type")).toBe(false);
    expect(screen.getByTestId("anchor").className.split(" ")).not.toContain(bareButton);
  });

  it("[atoms.link.target] is a polymorphic target: <Button as={Link}> and <Text as={Link}> keep the anchor's href and Link's own props", () => {
    render(<><Button as={Link} href="/x" underline="hover">버튼</Button><Text as={Link} href="/y" underline="hover">글자</Text></>);
    expect(screen.getByRole("link", { name: "버튼" }).getAttribute("href")).toBe("/x");
    expect(screen.getByRole("link", { name: "글자" }).getAttribute("href")).toBe("/y");
    // @ts-expect-error an anchor-based target has no `to`
    const stray = <Button as={Link} to="/x">길</Button>;
    expect(stray).toBeTruthy();
  });

  it("[atoms.link.target] tells once in development that a tag other than a or button cannot be reached by keyboard", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(<><Link as="span">가</Link><Link as="span">나</Link></>);
    expect(error).toHaveBeenCalledTimes(1);
    expect(String(error.mock.calls[0]?.[0])).toContain("<span>");
    error.mockRestore();
  });

  it("[atoms.link.target] marks the keyboard focus on its own element, and not a pointer focus", () => {
    render(<Link href="#a">링크</Link>);
    const link = screen.getByRole("link", { name: "링크" });
    act(() => link.focus());
    expect(link.getAttribute("data-focused")).toBe("true");
    fireEvent.keyDown(link, { key: "Tab" });
    act(() => link.blur());
    act(() => link.focus());
    expect(link.getAttribute("data-focus-visible")).toBe("true");
  });

  it("[atoms.link.target] merges the caller's handlers and className with its own", () => {
    let focused = 0;
    render(<Link href="#a" className="mine" onFocus={() => { focused += 1; }}>링크</Link>);
    const link = screen.getByRole("link", { name: "링크" });
    expect(link.className.split(" ")).toContain("mine");
    act(() => link.focus());
    expect(focused).toBe(1);
  });
});
