import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PaperProvider } from "../theme/PaperProvider";
import { Pager, type PagerProps } from "./Pager";
import { pagerGap } from "./Pager.css";

afterEach(cleanup);

const show = (props: Partial<PagerProps> = {}) => render(<Pager pages={40} data-testid="pager" {...props} />);
const items = () => within(screen.getByRole("list")).getAllByRole("listitem", { hidden: true });
const current = () => screen.getAllByRole("button").filter((button) => button.getAttribute("aria-current") === "page");

describe("Pager", () => {
  it("[molecules.pager.nav] is a named nav holding an ordered list of items", () => {
    show();
    const nav = screen.getByRole("navigation", { name: "Pagination" });
    expect(nav.tagName).toBe("NAV");
    expect(within(nav).getByRole("list").tagName).toBe("OL");
    expect(items()).toHaveLength(9);
  });

  it("[molecules.pager.nav] speaks its names in the locale, and each prop replaces one", () => {
    const { unmount } = render(<PaperProvider storageKey={null} locale="ko"><Pager pages={40} defaultPage={3} /></PaperProvider>);
    expect(screen.getByRole("navigation", { name: "쪽 이동" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "이전 쪽" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "다음 쪽" })).toBeTruthy();
    unmount();
    show({ label: "Results", previousLabel: "Back", nextLabel: "Forward" });
    expect(screen.getByRole("navigation", { name: "Results" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Back" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Forward" })).toBeTruthy();
  });

  it("[molecules.pager.current] marks exactly one page with aria-current at every page", () => {
    for (const page of [1, 2, 5, 20, 38, 40]) {
      show({ page });
      expect(current(), String(page)).toHaveLength(1);
      expect(current()[0]!.textContent).toBe(String(page));
      cleanup();
    }
  });

  it("[molecules.pager.current] draws the current page framed and the others ghost", () => {
    show({ page: 1 });
    const className = (name: string) => screen.getByRole("button", { name }).className;
    expect(className("Page 1")).not.toBe(className("Page 2"));
    expect(className("Page 2")).toBe(className("Page 40"));
  });

  it("[molecules.pager.window] keeps the same number of items while paging, and shows the ellipses as hidden items", () => {
    show({ defaultPage: 1 });
    const counts = new Set<number>();
    for (let step = 0; step < 39; step += 1) {
      counts.add(items().length);
      fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    }
    counts.add(items().length);
    expect([...counts]).toEqual([9]);
    cleanup();
    show({ page: 20 });
    const gaps = items().filter((item) => item.getAttribute("aria-hidden") === "true");
    expect(gaps).toHaveLength(2);
    expect(gaps[0]!.className).toContain(pagerGap.sm);
    expect(gaps.every((gap) => gap.textContent === "…")).toBe(true);
  });

  it("[molecules.pager.window] shows every page of a short list, and siblings and boundary widen the window", () => {
    show({ pages: 5 });
    expect(screen.getAllByRole("button", { name: /^Page / })).toHaveLength(5);
    cleanup();
    show({ page: 20, siblings: 2, boundary: 2 });
    expect(items()).toHaveLength(13);
  });

  it("[molecules.pager.edges] disables previous on the first page and next on the last, and keeps them in the DOM", () => {
    show({ page: 1 });
    expect((screen.getByRole("button", { name: "Previous page" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement).disabled).toBe(false);
    cleanup();
    show({ page: 40 });
    expect((screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Previous page" }) as HTMLButtonElement).disabled).toBe(false);
    cleanup();
    show({ pages: 1 });
    expect(items()).toHaveLength(3);
    expect((screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("[molecules.pager.labels] names every number Page n, and pageLabel replaces it", () => {
    show({ page: 20 });
    expect(screen.getByRole("button", { name: "Page 21" }).textContent).toBe("21");
    cleanup();
    show({ page: 20, pageLabel: (n) => `Go to ${n}` });
    expect(screen.getByRole("button", { name: "Go to 21" })).toBeTruthy();
  });

  it("[molecules.pager.controlled] pages itself from defaultPage when uncontrolled and calls onPageChange", () => {
    const onPageChange = vi.fn();
    show({ defaultPage: 3, onPageChange });
    expect(current()[0]!.textContent).toBe("3");
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenLastCalledWith(4);
    expect(current()[0]!.textContent).toBe("4");
    fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
    fireEvent.click(screen.getByRole("button", { name: "Page 2" }));
    expect(onPageChange.mock.calls.map(([n]) => n)).toEqual([4, 3, 2]);
    fireEvent.click(screen.getByRole("button", { name: "Page 2" }));
    expect(onPageChange).toHaveBeenCalledTimes(3);
  });

  it("[molecules.pager.controlled] follows page when controlled and moves only when the parent does", () => {
    const onPageChange = vi.fn();
    const { rerender } = render(<Pager pages={10} page={4} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Page 5" }));
    expect(onPageChange).toHaveBeenCalledWith(5);
    expect(current()[0]!.textContent).toBe("4");
    rerender(<Pager pages={10} page={5} onPageChange={onPageChange} />);
    expect(current()[0]!.textContent).toBe("5");
  });

  it("[molecules.pager.controlled] lets a parent hold the page in its own state", () => {
    function Parent() {
      const [page, setPage] = useState(2);
      return <><Pager pages={9} page={page} onPageChange={setPage} /><output>{page}</output></>;
    }
    render(<Parent />);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByRole("status", { hidden: true }).textContent).toBe("3");
  });

  it("[molecules.pager.controlled] keeps a page outside the list inside it", () => {
    show({ page: 99, pages: 10 });
    expect(current()[0]!.textContent).toBe("10");
  });

  it("[molecules.pager.links] makes every page a real link with linkProps, and previous and next too", () => {
    show({ page: 5, pages: 9, linkProps: (n) => ({ href: `?page=${n}` }) });
    for (const n of [1, 5, 9]) expect(screen.getByRole("link", { name: `Page ${n}` }).getAttribute("href")).toBe(`?page=${n}`);
    expect(screen.getByRole("link", { name: "Previous page" }).getAttribute("href")).toBe("?page=4");
    expect(screen.getByRole("link", { name: "Next page" }).getAttribute("href")).toBe("?page=6");
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(screen.getByRole("link", { name: "Page 5" }).getAttribute("aria-current")).toBe("page");
  });

  it("[molecules.pager.links] puts no button inside a link, takes the link component through as, and an end is a disabled button that stays in the DOM", () => {
    const Route = ({ to, children, ...rest }: { to: string; children?: React.ReactNode }) => <a href={to} data-route={to} {...rest}>{children}</a>;
    show({ page: 1, pages: 3, as: Route, linkProps: (n) => ({ to: `/p/${n}` }) });
    expect(document.querySelector("a button, button a")).toBeNull();
    expect(screen.getByRole("link", { name: "Page 2" }).getAttribute("data-route")).toBe("/p/2");
    const previous = screen.getByLabelText("Previous page");
    expect(previous.getAttribute("href")).toBeNull();
    expect(previous.tagName).toBe("BUTTON");
    expect((previous as HTMLButtonElement).disabled).toBe(true);
  });

  it("[molecules.pager.nav] sends ref and native attributes and className and data-testid to the nav", () => {
    const ref = createRef<HTMLElement>();
    show({ ref, id: "results", lang: "en", className: "mine" } as Partial<PagerProps>);
    const nav = screen.getByTestId("pager");
    expect(ref.current).toBe(nav);
    expect(nav.tagName).toBe("NAV");
    expect(nav.id).toBe("results");
    expect(nav.className).toContain("mine");
  });

  it("[molecules.pager.nav] reaches every control with the keyboard in order", () => {
    show({ page: 1, pages: 3 });
    const order = screen.getAllByRole("button").filter((button) => !(button as HTMLButtonElement).disabled);
    expect(order.map((button) => button.getAttribute("aria-label"))).toEqual(["Page 1", "Page 2", "Page 3", "Next page"]);
    act(() => order[1]!.focus());
    expect(document.activeElement).toBe(order[1]);
  });
});
