import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { tableStickyPaint } from "../primitives/paint/recipes.css";
import { DENSITIES } from "../tokens";
import { Table } from "./Table";
import { tableBox, tableDensity, tableInset, tableNumeric, tableTruncate } from "./Table.css";

afterEach(cleanup);

const sample = (props: Parameters<typeof Table>[0] = {}) => (
  <Table aria-label="History" {...props}>
    <Table.Head>
      <Table.Row>
        <Table.Header>File</Table.Header>
        <Table.Header numeric>Started</Table.Header>
      </Table.Row>
    </Table.Head>
    <Table.Body>
      <Table.Row>
        <Table.Header scope="row">benchy.gcode</Table.Header>
        <Table.Cell numeric>11/14 09:20</Table.Cell>
      </Table.Row>
      <Table.Row selected>
        <Table.Cell truncate>cube.gcode</Table.Cell>
        <Table.Cell colSpan={1}>done</Table.Cell>
      </Table.Row>
    </Table.Body>
  </Table>
);

describe("Table", () => {
  it("[components.table.anatomy] is a native table whose parts are thead, tbody, tr, th and td, with a column scope unless the header says row", () => {
    render(sample());
    const table = screen.getByRole("table", { name: "History" });
    expect(table.tagName).toBe("TABLE");
    expect(table.querySelector("thead > tr > th")).toBeTruthy();
    expect(table.querySelectorAll("tbody > tr")).toHaveLength(2);
    expect(screen.getByRole("columnheader", { name: "File" }).getAttribute("scope")).toBe("col");
    expect(screen.getByRole("rowheader", { name: "benchy.gcode" }).getAttribute("scope")).toBe("row");
    expect(screen.getByRole("cell", { name: "done" }).getAttribute("colspan")).toBe("1");
  });

  it("[components.table.box] gives ref and native attributes to the table, and className, style and data-testid to the box around it", () => {
    const ref = createRef<HTMLTableElement>();
    render(sample({ ref, id: "t", className: "mine", style: { opacity: 0.5 }, "data-testid": "box" }));
    const table = screen.getByRole("table");
    const box = screen.getByTestId("box");
    expect(ref.current).toBe(table);
    expect(table.id).toBe("t");
    expect(box.contains(table)).toBe(true);
    expect(box.parentElement?.contains(table)).toBe(true);
    expect(box.classList.contains("mine")).toBe(true);
    expect(table.classList.contains("mine")).toBe(false);
    expect(box.style.opacity).toBe("0.5");
    expect(table.hasAttribute("data-testid")).toBe(false);
  });

  it("[components.table.density] puts a density class on the table, one for each step, regular by default", () => {
    const classes = DENSITIES.map((density) => {
      const view = render(sample({ density }));
      const found = [...view.getByRole("table").classList].filter((name) => Object.values(tableDensity).includes(name));
      view.unmount();
      return found;
    });
    expect(classes.map((found) => found.length)).toEqual([1, 1, 1]);
    expect(new Set(classes.flat()).size).toBe(3);
    render(sample());
    expect(screen.getByRole("table").classList.contains(tableDensity.regular)).toBe(true);
  });

  it("[components.table.inset] sets the outer inset from the inset prop and only then", () => {
    const { rerender } = render(sample());
    const box = () => screen.getByRole("table").parentElement as HTMLElement;
    expect(Object.values(tableInset).some((name) => box().classList.contains(name))).toBe(false);
    rerender(sample({ inset: "xl" }));
    expect(box().classList.contains(tableInset.xl)).toBe(true);
  });

  it("[components.table.numeric] ends the alignment of a numeric header and cell and no other", () => {
    render(sample());
    expect(screen.getByRole("columnheader", { name: "Started" }).classList.contains(tableNumeric)).toBe(true);
    expect(screen.getByRole("cell", { name: "11/14 09:20" }).classList.contains(tableNumeric)).toBe(true);
    expect(screen.getByRole("columnheader", { name: "File" }).classList.contains(tableNumeric)).toBe(false);
  });

  it("[components.table.truncate] marks a truncating cell and no other", () => {
    render(sample());
    expect(screen.getByRole("cell", { name: "cube.gcode" }).classList.contains(tableTruncate)).toBe(true);
    expect(screen.getByRole("cell", { name: "done" }).classList.contains(tableTruncate)).toBe(false);
  });

  it("[components.table.row] says aria-selected only when selected is given, and marks the selected row", () => {
    render(
      <Table aria-label="Rows">
        <Table.Body>
          <Table.Row data-testid="plain"><Table.Cell>a</Table.Cell></Table.Row>
          <Table.Row selected data-testid="chosen"><Table.Cell>b</Table.Cell></Table.Row>
          <Table.Row selected={false} data-testid="not"><Table.Cell>c</Table.Cell></Table.Row>
        </Table.Body>
      </Table>,
    );
    expect(screen.getByTestId("plain").hasAttribute("aria-selected")).toBe(false);
    expect(screen.getByTestId("chosen").getAttribute("aria-selected")).toBe("true");
    expect(screen.getByTestId("chosen").hasAttribute("data-selected")).toBe(true);
    expect(screen.getByTestId("not").getAttribute("aria-selected")).toBe("false");
    expect(screen.getByTestId("not").hasAttribute("data-selected")).toBe(false);
  });

  it("[components.table.row] adds the item face to a hoverable row only", () => {
    render(
      <Table aria-label="Rows">
        <Table.Body>
          <Table.Row data-testid="still"><Table.Cell>a</Table.Cell></Table.Row>
          <Table.Row hoverable data-testid="live"><Table.Cell>b</Table.Cell></Table.Row>
        </Table.Body>
      </Table>,
    );
    expect(screen.getByTestId("live").classList.length).toBeGreaterThan(screen.getByTestId("still").classList.length);
  });

  it("[components.table.sort] names the sort state with aria-sort and makes a button of a header that has onSort", () => {
    const onSort = vi.fn();
    render(
      <Table aria-label="Sortable">
        <Table.Head>
          <Table.Row>
            <Table.Header sort="descending" onSort={onSort}>Started</Table.Header>
            <Table.Header onSort={onSort}>File</Table.Header>
            <Table.Header sort="ascending">Result</Table.Header>
            <Table.Header>Plain</Table.Header>
          </Table.Row>
        </Table.Head>
      </Table>,
    );
    expect(screen.getByRole("columnheader", { name: "Started" }).getAttribute("aria-sort")).toBe("descending");
    expect(screen.getByRole("columnheader", { name: "File" }).getAttribute("aria-sort")).toBe("none");
    expect(screen.getByRole("columnheader", { name: "Result" }).getAttribute("aria-sort")).toBe("ascending");
    expect(screen.getByRole("columnheader", { name: "Plain" }).hasAttribute("aria-sort")).toBe(false);
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Started", "File"]);
    fireEvent.click(screen.getByRole("button", { name: "File" }));
    expect(onSort).toHaveBeenCalledTimes(1);
  });

  it("[components.table.scroll-region] is a named region and a tab stop only while the box overflows, sideways or vertically", () => {
    const observers: Array<() => void> = [];
    vi.stubGlobal("ResizeObserver", class { constructor(callback: () => void) { observers.push(callback); } observe() {} disconnect() {} });
    const size = { scrollWidth: 100, clientWidth: 100, scrollHeight: 100, clientHeight: 100 };
    for (const key of Object.keys(size) as Array<keyof typeof size>) {
      vi.spyOn(HTMLElement.prototype, key, "get").mockImplementation(() => size[key]);
    }
    const { container } = render(sample());
    const box = container.firstElementChild as HTMLElement;
    expect(box.hasAttribute("tabindex")).toBe(false);
    expect(box.hasAttribute("role")).toBe(false);
    expect(box.hasAttribute("aria-label")).toBe(false);
    expect(box.hasAttribute("aria-labelledby")).toBe(false);
    size.scrollHeight = 300;
    act(() => observers.forEach((callback) => callback()));
    expect(box.getAttribute("tabindex")).toBe("0");
    expect(box.getAttribute("role")).toBe("region");
    expect(box.getAttribute("aria-label")).toBe("History");
    expect(screen.getByRole("table", { name: "History" })).toBeTruthy();
    size.scrollHeight = 100;
    size.scrollWidth = 300;
    act(() => observers.forEach((callback) => callback()));
    expect(box.getAttribute("tabindex")).toBe("0");
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("[components.table.scroll-region] gives an unnamed overflowing box no region role, and names it by aria-labelledby when the table is", () => {
    const observers: Array<() => void> = [];
    vi.stubGlobal("ResizeObserver", class { constructor(callback: () => void) { observers.push(callback); } observe() {} disconnect() {} });
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(() => 300);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => 100);
    const { container, rerender } = render(sample({ "aria-label": undefined }));
    const box = container.firstElementChild as HTMLElement;
    act(() => observers.forEach((callback) => callback()));
    expect(box.getAttribute("tabindex")).toBe("0");
    expect(box.hasAttribute("role")).toBe(false);
    expect(box.hasAttribute("aria-labelledby")).toBe(false);
    rerender(sample({ "aria-label": undefined, "aria-labelledby": "caption" }));
    expect(box.getAttribute("role")).toBe("region");
    expect(box.getAttribute("aria-labelledby")).toBe("caption");
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("[components.table.overflow] marks the scroll box data-focus-visible for a keyboard focus only, which draws Paper's ring", () => {
    vi.stubGlobal("ResizeObserver", class { constructor(callback: () => void) { callback(); } observe() {} disconnect() {} });
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(() => 300);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => 100);
    const { container } = render(sample());
    const box = container.firstElementChild as HTMLElement;
    expect(box.classList.contains(tableBox)).toBe(true);
    fireEvent.pointerDown(box, { pointerType: "mouse" });
    act(() => box.focus());
    expect(box.hasAttribute("data-focus-visible")).toBe(false);
    act(() => box.blur());
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => box.focus());
    expect(box.hasAttribute("data-focus-visible")).toBe(true);
    act(() => box.blur());
    expect(box.hasAttribute("data-focus-visible")).toBe(false);
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("[components.table.sticky] marks a table whose header sticks", () => {
    const { rerender } = render(sample());
    expect(screen.getByRole("table").classList.contains(tableStickyPaint)).toBe(false);
    rerender(sample({ stickyHeader: true }));
    expect(screen.getByRole("table").classList.contains(tableStickyPaint)).toBe(true);
  });
});
