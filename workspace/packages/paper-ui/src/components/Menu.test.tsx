import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "../atoms/Button";
import { Menu } from "./Menu";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

type Handlers = { onSelect?: () => void; onCheckedChange?: (checked: boolean) => void; contentLabel?: string };
const menu = ({ onSelect, onCheckedChange, contentLabel }: Handlers = {}, props: Partial<Parameters<typeof Menu>[0]> = {}) => (
  <Menu {...props}>
    <Button as={Menu.Trigger}>Actions</Button>
    <Menu.Content aria-label={contentLabel}>
      <Menu.Heading>File</Menu.Heading>
      <Menu.Item onSelect={onSelect}>Rename</Menu.Item>
      <Menu.Item disabled>Archive</Menu.Item>
      <Menu.Item hint="Del" danger>Delete</Menu.Item>
      <Menu.Divider />
      <Menu.CheckItem onCheckedChange={onCheckedChange}>Notifications</Menu.CheckItem>
      <Menu.Item>Rotate</Menu.Item>
    </Menu.Content>
  </Menu>
);

const trigger = () => screen.getByRole("button", { name: "Actions" });
const item = (name: string) => [...document.querySelectorAll<HTMLElement>("[role^=menuitem]")].find((node) => node.textContent?.startsWith(name))!;
const press = (key: string, target: Element = document.activeElement!, init: object = {}) => fireEvent.keyDown(target, { key, ...init });
const settle = async () => {
  await act(async () => { await new Promise((resolve) => requestAnimationFrame(resolve)); });
  await act(async () => { await new Promise((resolve) => requestAnimationFrame(resolve)); });
};
const openByKey = (key: string) => {
  act(() => trigger().focus());
  press(key);
};

describe("Menu", () => {
  it("[components.menu.roles] is a menu of menuitems named by its trigger, and the trigger says it opens a menu", () => {
    render(menu());
    expect(trigger().getAttribute("aria-haspopup")).toBe("menu");
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.click(trigger());
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    const list = screen.getByRole("menu", { name: "Actions" });
    expect(trigger().getAttribute("aria-controls")).toBe(list.id);
    expect(screen.getAllByRole("menuitem").map((node) => node.textContent)).toEqual(["Rename", "Archive", "DeleteDel", "Rotate"]);
    expect(screen.getByRole("separator")).toBeTruthy();
  });

  it("[components.menu.roles] takes the caller's aria-label over the trigger as its name", () => {
    render(menu({ contentLabel: "File actions" }));
    fireEvent.click(trigger());
    const list = screen.getByRole("menu", { name: "File actions" });
    expect(list.getAttribute("aria-labelledby")).toBeNull();
  });

  it("[components.menu.roles] makes a check item a menuitemcheckbox that says whether it is checked, and a heading is no item", () => {
    const onCheckedChange = vi.fn();
    render(menu({ onCheckedChange }));
    fireEvent.click(trigger());
    const check = screen.getByRole("menuitemcheckbox", { name: "Notifications" });
    expect(check.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(check);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole("menuitemcheckbox", { name: "Notifications" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByText("File").getAttribute("role")).toBe("presentation");
    expect(screen.queryByRole("menuitem", { name: "File" })).toBeNull();
  });

  it("[components.menu.keyboard] opens on Enter, Space and ArrowDown with the first item focused", () => {
    for (const key of ["Enter", " ", "ArrowDown"]) {
      render(menu());
      openByKey(key);
      if (key === "ArrowDown") expect(screen.getByRole("menu")).toBeTruthy();
      else fireEvent.click(trigger());
      expect(document.activeElement).toBe(item("Rename"));
      cleanup();
    }
  });

  it("[components.menu.keyboard] opens on ArrowUp with the last item focused", () => {
    render(menu());
    openByKey("ArrowUp");
    expect(document.activeElement).toBe(item("Rotate"));
  });

  it("[components.menu.keyboard] moves with Down, Up, Home and End past a disabled item and does not wrap", () => {
    render(menu());
    openByKey("ArrowDown");
    press("ArrowDown");
    expect(document.activeElement).toBe(item("Delete"));
    press("ArrowDown");
    expect(document.activeElement).toBe(item("Notifications"));
    press("End");
    expect(document.activeElement).toBe(item("Rotate"));
    press("ArrowDown");
    expect(document.activeElement).toBe(item("Rotate"));
    press("Home");
    expect(document.activeElement).toBe(item("Rename"));
    press("ArrowUp");
    expect(document.activeElement).toBe(item("Rename"));
  });

  it("[components.menu.keyboard] keeps a disabled item out of the focus order, and it never selects", () => {
    const onSelect = vi.fn();
    render(<Menu defaultOpen><Button as={Menu.Trigger}>Actions</Button><Menu.Content><Menu.Item disabled onSelect={onSelect}>Archive</Menu.Item><Menu.Item>Rename</Menu.Item></Menu.Content></Menu>);
    const archive = screen.getByRole("menuitem", { name: "Archive" }) as HTMLButtonElement;
    expect(archive.disabled).toBe(true);
    fireEvent.click(archive);
    expect(onSelect).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Rename" }));
  });

  it("[components.menu.keyboard] selecting an item tells the owner and closes the menu, and a check item stays open", () => {
    const onSelect = vi.fn();
    render(menu({ onSelect }));
    fireEvent.click(trigger());
    fireEvent.click(item("Notifications"));
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(item("Rename"));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
  });

  it("[components.menu.focus] closes on Escape, and focus goes back to the trigger", async () => {
    render(menu());
    openByKey("ArrowDown");
    press("Escape");
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    await settle();
    expect(document.activeElement).toBe(trigger());
  });

  it("[components.menu.focus] closes when focus leaves it, as Tab does", () => {
    render(<>{menu()}<button>Outside</button></>);
    openByKey("ArrowDown");
    expect(document.activeElement).toBe(item("Rename"));
    act(() => screen.getByText("Outside").focus());
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
  });

  it("[components.menu.focus] closes on the Option+Tab keydown that only reaches the list in macOS WebKit", () => {
    render(menu());
    openByKey("ArrowDown");
    press("Tab", document.activeElement!, { altKey: true });
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
  });

  it("[components.menu.typeahead] moves to the next item whose text starts with what is typed, skips disabled items, and starts over after a pause", () => {
    vi.useFakeTimers();
    render(menu());
    openByKey("ArrowDown");
    press("a");
    expect(document.activeElement).toBe(item("Rename"));
    act(() => { vi.advanceTimersByTime(600); });
    press("r");
    expect(document.activeElement).toBe(item("Rotate"));
    press("r");
    expect(document.activeElement).toBe(item("Rename"));
    act(() => { vi.advanceTimersByTime(600); });
    press("r");
    press("o");
    expect(document.activeElement).toBe(item("Rotate"));
    act(() => { vi.advanceTimersByTime(600); });
    press("n");
    expect(document.activeElement).toBe(item("Notifications"));
  });

  it("[components.menu.roles] reports a part used outside Menu", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Menu.Item>Lonely</Menu.Item>)).toThrow(/Floating parts|inside/);
    error.mockRestore();
  });

  it("[components.menu.roles] sends ref to the element that carries the meaning and className to the visible box", () => {
    const item = createRef<HTMLButtonElement>();
    const content = createRef<HTMLDivElement>();
    render(<Menu defaultOpen><Button as={Menu.Trigger}>Actions</Button><Menu.Content ref={content} className="own" data-testid="list"><Menu.Item ref={item} className="row">Rename</Menu.Item></Menu.Content></Menu>);
    expect(item.current).toBe(screen.getByRole("menuitem"));
    expect(item.current?.classList.contains("row")).toBe(true);
    expect(content.current).toBe(screen.getByRole("menu"));
    expect(screen.getByTestId("list")).toBe(screen.getByRole("menu"));
    expect(screen.getByRole("menu").classList.contains("own")).toBe(true);
  });
});
