import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Dialog } from "./Dialog";
import { Floating } from "../primitives/float/Floating";
import { stack } from "../primitives/float/Floating.css";
import { controlSize } from "../primitives/control/Control.css";
import { paintClass } from "../primitives/paint/Paint";
import { Sidebar } from "./Sidebar";
import { sidebarScrim, sidebarWidth } from "./Sidebar.css";

// jsdom has no inert; React Aria decides between inert and aria-hidden when it is first imported.
vi.hoisted(() => {
  Object.defineProperty(HTMLElement.prototype, "inert", {
    configurable: true,
    get(this: HTMLElement) { return this.hasAttribute("inert"); },
    set(this: HTMLElement, value: boolean) { this.toggleAttribute("inert", value); },
  });
});

let drawer = false;
const listeners = new Set<() => void>();
const setDrawer = (next: boolean) => {
  drawer = next;
  act(() => listeners.forEach((notify) => notify()));
};

beforeEach(() => {
  drawer = false;
  listeners.clear();
  window.matchMedia = ((query: string) => ({
    matches: drawer && query.startsWith("not all and"),
    media: query,
    addEventListener: (_type: string, notify: () => void) => { listeners.add(notify); },
    removeEventListener: (_type: string, notify: () => void) => { listeners.delete(notify); },
  })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
  cleanup();
  delete (window as { matchMedia?: unknown }).matchMedia;
});

const classesOf = (element: Element) => [...element.classList];

function Shell({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>메뉴</button>
      <Sidebar label="Main" open={open} onOpenChange={(next) => { setOpen(next); onOpenChange?.(next); }}>
        <Sidebar.Group title="프린터">
          <Sidebar.Item as="a" href="/" current>대시보드</Sidebar.Item>
          <Sidebar.Item as="a" href="/files">파일</Sidebar.Item>
        </Sidebar.Group>
        <Sidebar.Divider />
        <Sidebar.Footer>
          <Sidebar.Item>업로드</Sidebar.Item>
        </Sidebar.Footer>
      </Sidebar>
    </>
  );
}

describe("Sidebar", () => {
  it("[components.sidebar.current] marks the current item with aria-current on the same ghost variant every item has, so its selected look draws it", () => {
    render(<Shell />);
    const current = screen.getByRole("link", { name: "대시보드" });
    const other = screen.getByRole("link", { name: "파일" });
    expect(current.getAttribute("aria-current")).toBe("page");
    expect(other.hasAttribute("aria-current")).toBe(false);
    const ghost = paintClass({ accent: "primary", variant: "ghost", hoverable: true }).split(" ");
    expect(ghost.length).toBeGreaterThan(0);
    expect(ghost.every((name) => current.classList.contains(name) && other.classList.contains(name))).toBe(true);
  });

  it("[components.sidebar.landmark] is a navigation named by label, whose group is named by its title", () => {
    render(<Shell />);
    expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy();
    const group = screen.getByRole("group", { name: "프린터" });
    expect(group.contains(screen.getByRole("link", { name: "대시보드" }))).toBe(true);
  });

  it("[components.sidebar.landmark] leaves a group with no title as a plain wrapper", () => {
    render(<Sidebar label="Main"><Sidebar.Group><Sidebar.Item>하나</Sidebar.Item></Sidebar.Group></Sidebar>);
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("[components.sidebar.fold] keeps the title as plain text and folds the items with an icon button named by the title", () => {
    render(<Sidebar label="Main"><Sidebar.Group collapsible title="프린터"><Sidebar.Item as="a" href="/">대시보드</Sidebar.Item></Sidebar.Group></Sidebar>);
    const button = screen.getByRole("button", { name: "프린터" });
    const title = screen.getByText("프린터");
    expect(button.contains(title)).toBe(false);
    expect(button.getAttribute("aria-labelledby")).toBe(title.id);
    expect(button.querySelector("svg")).not.toBeNull();
    expect(button.getAttribute("aria-expanded")).toBe("true");
    const list = document.getElementById(button.getAttribute("aria-controls")!)!;
    expect(list.contains(screen.getByRole("link", { name: "대시보드" }))).toBe(true);
    expect(screen.getByRole("group", { name: "프린터" })).toBeTruthy();
    fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(list.hasAttribute("hidden")).toBe(true);
    expect(screen.queryByRole("link", { name: "대시보드" })).toBeNull();
    fireEvent.click(button);
    expect(screen.getByRole("link", { name: "대시보드" })).toBeTruthy();
  });

  it("[components.sidebar.current] sizes every item with size, sm by default, and sets only the current one strong", () => {
    render(<Sidebar label="Main"><Sidebar.Item current>하나</Sidebar.Item><Sidebar.Item>둘</Sidebar.Item></Sidebar>);
    const [first, second] = screen.getAllByRole("button");
    expect(second!.classList.contains(controlSize.sm)).toBe(true);
    expect(classesOf(first!)).not.toEqual(classesOf(second!));
    cleanup();
    render(<Sidebar label="Main" size="lg"><Sidebar.Item>하나</Sidebar.Item></Sidebar>);
    const large = screen.getByRole("button");
    expect(large.classList.contains(controlSize.lg)).toBe(true);
    expect(large.classList.contains(controlSize.sm)).toBe(false);
  });

  it("[components.sidebar.fold] takes open as a controlled value and defaultOpen=false as a folded start", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<Sidebar label="Main"><Sidebar.Group collapsible title="프린터" open={false} onOpenChange={onOpenChange}><Sidebar.Item>하나</Sidebar.Item></Sidebar.Group></Sidebar>);
    const button = screen.getByRole("button", { name: "프린터" });
    fireEvent.click(button);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(button.getAttribute("aria-expanded")).toBe("false");
    rerender(<Sidebar label="Main"><Sidebar.Group collapsible title="프린터" open onOpenChange={onOpenChange}><Sidebar.Item>하나</Sidebar.Item></Sidebar.Group></Sidebar>);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    cleanup();
    render(<Sidebar label="Main"><Sidebar.Group collapsible title="프린터" defaultOpen={false}><Sidebar.Item>하나</Sidebar.Item></Sidebar.Group></Sidebar>);
    expect(screen.getByRole("button", { name: "프린터" }).getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("button", { name: "하나" })).toBeNull();
  });

  it("[components.sidebar.rail] stays reachable and takes no part in the open state while the page is wide", () => {
    render(<Shell />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(nav.hasAttribute("inert")).toBe(false);
    expect(document.querySelector(`.${sidebarScrim}`)).toBeNull();
  });

  it("[components.sidebar.drawer] is inert while the drawer is closed, and reachable again when it opens", () => {
    drawer = true;
    render(<Shell />);
    const nav = document.querySelector("nav")!;
    expect(nav.hasAttribute("inert")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "메뉴" }));
    expect(nav.hasAttribute("inert")).toBe(false);
    expect(document.querySelector(`.${sidebarScrim}`)).not.toBeNull();
  });

  it("[components.sidebar.drawer] takes focus when it opens and gives it back to what opened it when it closes", () => {
    drawer = true;
    render(<Shell />);
    const opener = screen.getByRole("button", { name: "메뉴" });
    act(() => opener.focus());
    fireEvent.click(opener);
    expect(document.querySelector("nav")!.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(document.activeElement).toBe(opener);
  });

  it("[components.sidebar.dismiss] closes on Escape", () => {
    drawer = true;
    const onOpenChange = vi.fn();
    render(<Shell onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "메뉴" }));
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(document.querySelector("nav")!.hasAttribute("inert")).toBe(true);
  });

  it("[components.sidebar.dismiss] closes when an item is pressed in the drawer, and leaves the rail alone", () => {
    drawer = true;
    const onOpenChange = vi.fn();
    render(<Shell onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "메뉴" }));
    fireEvent.click(screen.getByRole("link", { name: "파일" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    cleanup();

    drawer = false;
    const onRail = vi.fn();
    render(<Shell onOpenChange={onRail} />);
    fireEvent.click(screen.getByRole("link", { name: "파일" }));
    expect(onRail).not.toHaveBeenCalled();
  });

  it("[components.sidebar.dismiss] closes when the scrim is pressed", () => {
    drawer = true;
    const onOpenChange = vi.fn();
    render(<Shell onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "메뉴" }));
    fireEvent.click(document.querySelector(`.${sidebarScrim}`)!);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(document.querySelector(`.${sidebarScrim}`)).toBeNull();
  });

  it("[components.sidebar.drawer] never becomes a drawer with collapseBelow never", () => {
    drawer = true;
    render(<Sidebar label="Main" collapseBelow="never"><Sidebar.Item>하나</Sidebar.Item></Sidebar>);
    expect(document.querySelector("nav")!.hasAttribute("inert")).toBe(false);
    expect(classesOf(document.querySelector("nav")!).length).toBeGreaterThan(0);
  });

  it("[components.sidebar.drawer] is a drawer at every width with collapseBelow always, whatever the media say", () => {
    drawer = false;
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { rerender } = render(<Sidebar label="Main" collapseBelow="always"><Sidebar.Item>하나</Sidebar.Item></Sidebar>);
    expect(document.querySelector("nav")!.hasAttribute("inert")).toBe(true);
    rerender(<Sidebar label="Main" collapseBelow="always" open><Sidebar.Item>하나</Sidebar.Item></Sidebar>);
    expect(document.querySelector("nav")!.hasAttribute("inert")).toBe(false);
    error.mockRestore();
  });

  it("[components.sidebar.offset] writes the bar height once, on the nav and the scrim", () => {
    drawer = true;
    render(<Sidebar label="Main" defaultOpen offset="3.5rem"><Sidebar.Item>하나</Sidebar.Item></Sidebar>);
    const nav = document.querySelector("nav")!;
    const scrim = document.querySelector<HTMLElement>(`.${sidebarScrim}`)!;
    expect(nav.getAttribute("style")).toMatch(/3\.5rem/);
    expect(scrim.getAttribute("style")).toBe(nav.getAttribute("style"));
  });

  it("[components.sidebar.drawer] lifts a popover opened inside the open drawer above it, and leaves a rail's popovers at their own tier", () => {
    drawer = true;
    const popover = (
      <Sidebar label="Main" defaultOpen>
        <Floating defaultOpen><Floating.Trigger>Anchor</Floating.Trigger><Floating.Content aria-label="Menu" data-testid="pop">Body</Floating.Content></Floating>
      </Sidebar>
    );
    const { unmount } = render(popover);
    expect(screen.getByTestId("pop").classList.contains(stack.modal)).toBe(true);
    unmount();
    drawer = false;
    render(popover);
    expect(screen.getByTestId("pop").classList.contains(stack.overlay)).toBe(true);
  });

  it("[components.sidebar.drawer] keeps Tab inside the drawer, wrapping from the last stop to the first and back", () => {
    drawer = true;
    render(<Shell />);
    fireEvent.click(screen.getByRole("button", { name: "메뉴" }));
    const links = [...document.querySelectorAll<HTMLElement>("nav a, nav button")];
    const first = links[0]!;
    const last = links[links.length - 1]!;
    act(() => last.focus());
    fireEvent.keyDown(last, { key: "Tab" });
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(last);
  });

  it("[components.sidebar.drawer] leaves focus where it is when the window widens under an open drawer, and returns it only on a real close", () => {
    drawer = true;
    render(<Shell />);
    const opener = screen.getByRole("button", { name: "메뉴" });
    act(() => opener.focus());
    fireEvent.click(opener);
    const link = screen.getByRole("link", { name: "파일" });
    act(() => link.focus());
    setDrawer(false);
    expect(document.activeElement).toBe(link);
  });

  it("[components.sidebar.dismiss] ignores an Escape pressed in a dialog that refuses it, and closes on one pressed in the drawer", () => {
    drawer = true;
    const onOpenChange = vi.fn();
    render(
      <Sidebar label="Main" defaultOpen onOpenChange={onOpenChange}>
        <Dialog defaultOpen><Dialog.Content title="Stay" keyboardDismissDisabled><button type="button">Inside</button></Dialog.Content></Dialog>
        <Sidebar.Item>하나</Sidebar.Item>
      </Sidebar>,
    );
    fireEvent.keyDown(screen.getByRole("button", { name: "Inside" }), { key: "Escape" });
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole("button", { name: "하나", hidden: true }), { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("[components.sidebar.dismiss] keeps the drawer open for a prevented press and for a press with a modifier or another button", () => {
    drawer = true;
    const onOpenChange = vi.fn();
    render(
      <Sidebar label="Main" defaultOpen onOpenChange={onOpenChange}>
        <Sidebar.Item as="a" href="/a" onClick={(event) => event.preventDefault()}>막힘</Sidebar.Item>
        <Sidebar.Item as="a" href="/b">열기</Sidebar.Item>
      </Sidebar>,
    );
    fireEvent.click(screen.getByRole("link", { name: "막힘" }));
    for (const modifier of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }]) {
      fireEvent.click(screen.getByRole("link", { name: "열기" }), modifier);
    }
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("link", { name: "열기" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("[components.sidebar.current] puts the badge after the label, leaves it out when null, and takes shape, accent, variant, disabled, className and data-testid", () => {
    const press = vi.fn();
    render(
      <Sidebar label="Main" collapseBelow="never">
        <Sidebar.Item icon={<svg data-testid="glyph" />} badge="3" className="mine" data-testid="one">하나</Sidebar.Item>
        <Sidebar.Item badge={null} data-testid="two">둘</Sidebar.Item>
        <Sidebar.Item shape="pill" accent="error" variant="soft" data-testid="three">셋</Sidebar.Item>
        <Sidebar.Item disabled onClick={press} data-testid="four">넷</Sidebar.Item>
      </Sidebar>,
    );
    const one = screen.getByTestId("one");
    expect(one.classList.contains("mine")).toBe(true);
    expect(one.querySelector("[data-testid=glyph]")).not.toBeNull();
    expect(one.lastElementChild!.textContent).toBe("3");
    expect(one.firstElementChild!.getAttribute("data-testid")).toBe("glyph");
    expect(screen.getByTestId("two").querySelectorAll("span").length).toBe(1);
    const same = paintClass({ accent: "primary", variant: "ghost", hoverable: true }).split(" ");
    expect(same.every((name) => one.classList.contains(name))).toBe(true);
    const three = screen.getByTestId("three");
    expect(paintClass({ accent: "error", variant: "soft", hoverable: true }).split(" ").every((name) => three.classList.contains(name))).toBe(true);
    expect(three.className).not.toBe(one.className);
    fireEvent.click(screen.getByTestId("four"));
    expect(press).not.toHaveBeenCalled();
    expect((screen.getByTestId("four") as HTMLButtonElement).disabled).toBe(true);
  });

  it("[components.sidebar.fold] counts an empty title as no title: no group name, and a collapsible one reports the development error", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(<Sidebar label="Main"><Sidebar.Group collapsible title=""><Sidebar.Item>하나</Sidebar.Item></Sidebar.Group></Sidebar>);
    expect(error.mock.calls.some(([message]) => String(message).startsWith("[paper-ui] A collapsible Sidebar.Group needs a title"))).toBe(true);
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.queryByRole("button", { name: "" })).toBeNull();
    error.mockRestore();
  });

  it("[components.sidebar.fold] reports the development error for a collapsible group given no title at all, and leaves the items in a plain wrapper", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    // @ts-expect-error a collapsible Sidebar.Group has a title
    render(<Sidebar label="Main"><Sidebar.Group collapsible><Sidebar.Item>하나</Sidebar.Item></Sidebar.Group></Sidebar>);
    expect(error.mock.calls.filter(([message]) => String(message).startsWith("[paper-ui] A collapsible Sidebar.Group needs a title"))).toHaveLength(1);
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.getByRole("button", { name: "하나" })).toBeTruthy();
    error.mockRestore();
  });

  it("[atoms.names.dev-warning] a collapsible Sidebar.Group without a title logs the development error once per mount, not on each render", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      // @ts-expect-error a collapsible Sidebar.Group has a title
      const view = render(<Sidebar label="Main"><Sidebar.Group collapsible><Sidebar.Item>하나</Sidebar.Item></Sidebar.Group></Sidebar>);
      // @ts-expect-error a collapsible Sidebar.Group has a title
      view.rerender(<Sidebar label="Main"><Sidebar.Group collapsible className="again"><Sidebar.Item>하나</Sidebar.Item></Sidebar.Group></Sidebar>);
      expect(error).toHaveBeenCalledTimes(1);
    } finally {
      error.mockRestore();
    }
  });

  it("[components.sidebar.rail] truncates a group title the same way whether or not the group folds", () => {
    render(
      <Sidebar label="Main">
        <Sidebar.Group title="Plain title"><Sidebar.Item>하나</Sidebar.Item></Sidebar.Group>
        <Sidebar.Group title="Folding title" collapsible><Sidebar.Item>둘</Sidebar.Item></Sidebar.Group>
      </Sidebar>,
    );
    const plain = classesOf(screen.getByText("Plain title"));
    const folding = classesOf(screen.getByText("Folding title"));
    expect(plain.sort()).toEqual(folding.sort());
  });

  it("[components.sidebar.footer] begins with a divider of its own, before the footer's children", () => {
    render(<Shell />);
    const footer = screen.getByRole("button", { name: "업로드" }).parentElement!;
    expect(footer.firstElementChild?.tagName).toBe("HR");
    expect(footer.lastElementChild).toBe(screen.getByRole("button", { name: "업로드" }));
  });

  it("[components.sidebar.rail] takes the rail width from width, lg by default", () => {
    const { rerender } = render(<Sidebar label="Main" collapseBelow="never"><Sidebar.Item>하나</Sidebar.Item></Sidebar>);
    expect(document.querySelector("nav")!.classList.contains(sidebarWidth.lg)).toBe(true);
    rerender(<Sidebar label="Main" collapseBelow="never" width="xl"><Sidebar.Item>하나</Sidebar.Item></Sidebar>);
    expect(document.querySelector("nav")!.classList.contains(sidebarWidth.xl)).toBe(true);
    expect(document.querySelector("nav")!.classList.contains(sidebarWidth.lg)).toBe(false);
  });

  describe("the page behind the drawer", () => {
    it("[components.sidebar.drawer-inert] makes the page behind an open drawer inert, but not the drawer or its scrim, and gives it back on closing", () => {
      drawer = true;
      render(<><main data-testid="page"><button type="button">Page</button></main><Shell /></>);
      const page = screen.getByTestId("page");
      expect(page.hasAttribute("inert")).toBe(false);
      fireEvent.click(screen.getByRole("button", { name: "메뉴" }));
      expect(page.hasAttribute("inert")).toBe(true);
      expect(screen.getByRole("button", { name: "메뉴" }).hasAttribute("inert")).toBe(true);
      const scrim = document.querySelector(`.${sidebarScrim}`)!;
      expect(scrim.hasAttribute("inert")).toBe(false);
      expect(document.querySelector("nav")!.closest("[inert]")).toBeNull();
      expect(document.querySelector("nav")!.hasAttribute("aria-modal")).toBe(false);
      fireEvent.keyDown(document.activeElement!, { key: "Escape" });
      expect(page.hasAttribute("inert")).toBe(false);
      expect(screen.getByRole("button", { name: "메뉴" }).hasAttribute("inert")).toBe(false);
    });

    it("[components.sidebar.drawer-inert] leaves the page alone while the sidebar is a rail", () => {
      render(<><main data-testid="page">Page</main><Shell /></>);
      fireEvent.click(screen.getByRole("button", { name: "메뉴" }));
      expect(screen.getByTestId("page").hasAttribute("inert")).toBe(false);
    });
  });

  describe("the scrim's presence", () => {
    const getAnimations = vi.fn((): unknown[] => []);
    const hold = () => {
      let finish!: () => void;
      const finished = new Promise<void>((resolve) => { finish = resolve; });
      getAnimations.mockImplementation(() => [{ playState: "running", finished }]);
      return () => act(async () => { finish(); await finished; });
    };
    beforeEach(() => {
      vi.stubGlobal("CSSTransition", class {});
      getAnimations.mockImplementation(() => []);
      Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: getAnimations });
    });
    afterEach(() => {
      vi.unstubAllGlobals();
      Reflect.deleteProperty(Element.prototype, "getAnimations");
    });

    it("[components.sidebar.scrim] fades in on opening, and stays marked exiting until the exit has played when the drawer closes", async () => {
      drawer = true;
      const settleEnter = hold();
      render(<Shell />);
      const menu = screen.getByRole("button", { name: "메뉴" });
      fireEvent.click(menu);
      const scrim = document.querySelector<HTMLElement>(`.${sidebarScrim}`)!;
      expect(scrim.getAttribute("data-presence")).toBe("entering");
      await settleEnter();
      expect(scrim.hasAttribute("data-presence")).toBe(false);
      const settleExit = hold();
      fireEvent.click(menu);
      const leaving = document.querySelector<HTMLElement>(`.${sidebarScrim}`)!;
      expect(leaving).toBe(scrim);
      expect(leaving.getAttribute("data-presence")).toBe("exiting");
      expect(leaving.getAttribute("aria-hidden")).toBe("true");
      await settleExit();
      expect(document.querySelector(`.${sidebarScrim}`)).toBeNull();
    });

    it("[components.sidebar.scrim] draws no scrim while the drawer is closed", () => {
      drawer = true;
      render(<Shell />);
      expect(document.querySelector(`.${sidebarScrim}`)).toBeNull();
    });
  });

  it("[components.sidebar.open-owned-by-app] keeps open when the window narrows and widens, and calls no onOpenChange for it", () => {
    const onOpenChange = vi.fn();
    render(<Shell onOpenChange={onOpenChange} />);
    const menu = screen.getByRole("button", { name: "메뉴" });
    fireEvent.click(menu);
    setDrawer(true);
    expect(menu.getAttribute("aria-expanded")).toBe("true");
    expect(document.querySelector(`.${sidebarScrim}`)).not.toBeNull();
    setDrawer(false);
    expect(menu.getAttribute("aria-expanded")).toBe("true");
    setDrawer(true);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(document.querySelector("nav")!.hasAttribute("inert")).toBe(false);
  });
});
