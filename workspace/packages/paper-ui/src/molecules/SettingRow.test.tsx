import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { Field } from "../atoms/Field";
import { SegmentControl } from "../atoms/SegmentControl";
import { Select } from "../atoms/Select";
import { Slider } from "../atoms/Slider";
import { Switch } from "../atoms/Switch";
import { SettingRow } from "./SettingRow";
import { settingRowRuled, settingRowVertical } from "./SettingRow.css";

afterEach(cleanup);

describe("SettingRow", () => {
  it("[molecules.setting-row.wiring] ties the label to the control by id and points the control at the description", () => {
    render(<SettingRow label="Sync" description="Keeps copies equal."><Switch /></SettingRow>);
    const control = screen.getByRole("switch", { name: "Sync" });
    expect(control.id).not.toBe("");
    expect(screen.getByText("Sync").getAttribute("for")).toBe(control.id);
    const description = screen.getByText("Keeps copies equal.");
    expect(control.getAttribute("aria-describedby")).toBe(description.id);
  });

  it("[molecules.setting-row.wiring] reaches every control that reads the field: Switch, Select, Field, Slider", () => {
    render(
      <>
        <SettingRow label="One" description="a"><Switch /></SettingRow>
        <SettingRow label="Two" description="b"><Select><Select.Option value="x">X</Select.Option></Select></SettingRow>
        <SettingRow label="Three" description="c"><Field /></SettingRow>
        <SettingRow label="Four" description="d"><Slider min={0} max={10} /></SettingRow>
      </>,
    );
    for (const [label, note] of [["One", "a"], ["Three", "c"], ["Four", "d"]] as const) {
      expect(screen.getByLabelText(label).getAttribute("aria-describedby"), label).toBe(screen.getByText(note).id);
    }
    const select = document.getElementById(screen.getByText("Two").getAttribute("for")!);
    expect(select).not.toBeNull();
    expect(select!.getAttribute("aria-describedby")).toBe(screen.getByText("b").id);
  });

  it("[molecules.setting-row.wiring] takes the id of the control from the id prop, and has no description wiring without one", () => {
    render(<SettingRow label="Sync" id="sync"><Switch /></SettingRow>);
    const control = screen.getByRole("switch");
    expect(control.id).toBe("sync");
    expect(control.hasAttribute("aria-describedby")).toBe(false);
  });

  it("[molecules.setting-row.wiring] leaves a SegmentControl its own aria-label, since it does not read the row context", () => {
    render(<SettingRow label="Range"><SegmentControl aria-label="Days" defaultValue="d"><SegmentControl.Item value="d">1</SegmentControl.Item><SegmentControl.Item value="w">7</SegmentControl.Item></SegmentControl></SettingRow>);
    const group = screen.getByRole("radiogroup", { name: "Days" });
    expect(group.id).not.toBe(screen.getByText("Range").getAttribute("for"));
  });

  it("[molecules.setting-row.wiring] passes disabled and required to the control", () => {
    render(<SettingRow label="Sync" disabled required><Switch /></SettingRow>);
    const control = screen.getByRole("switch") as HTMLInputElement;
    expect(control.disabled).toBe(true);
    expect(control.required).toBe(true);
  });

  it("[molecules.setting-row.label-click] toggles a Switch when its label is clicked", () => {
    render(<SettingRow label="Sync"><Switch /></SettingRow>);
    const control = screen.getByRole("switch", { name: "Sync" }) as HTMLInputElement;
    expect(control.checked).toBe(false);
    fireEvent.click(screen.getByText("Sync"));
    expect(control.checked).toBe(true);
    fireEvent.click(screen.getByText("Sync"));
    expect(control.checked).toBe(false);
  });

  it("[molecules.setting-row.orientation] lays out horizontally by default and stacks for vertical, with the same markup order", () => {
    const { rerender } = render(<SettingRow label="Name" data-testid="row"><Field /></SettingRow>);
    expect(screen.getByTestId("row").className).not.toContain(settingRowVertical);
    rerender(<SettingRow label="Name" orientation="vertical" data-testid="row"><Field /></SettingRow>);
    const row = screen.getByTestId("row");
    expect(row.className).toContain(settingRowVertical);
    expect(row.firstElementChild!.contains(screen.getByText("Name"))).toBe(true);
    expect(row.lastElementChild!.contains(screen.getByRole("textbox"))).toBe(true);
  });

  it("[molecules.setting-row.list] is a list of list items inside SettingRow.List and a plain div outside", () => {
    const { unmount } = render(
      <SettingRow.List data-testid="list">
        <SettingRow label="One" data-testid="one"><Switch /></SettingRow>
        <SettingRow label="Two" data-testid="two"><Switch /></SettingRow>
        <SettingRow label="Three" data-testid="three"><Switch /></SettingRow>
      </SettingRow.List>,
    );
    expect(screen.getByTestId("list").tagName).toBe("UL");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    for (const id of ["one", "two", "three"]) {
      expect(screen.getByTestId(id).tagName, id).toBe("LI");
      expect(screen.getByTestId(id).className, id).toContain(settingRowRuled);
    }
    unmount();
    render(<SettingRow label="Solo" data-testid="solo"><Switch /></SettingRow>);
    expect(screen.getByTestId("solo").tagName).toBe("DIV");
    expect(screen.getByTestId("solo").className).not.toContain(settingRowRuled);
    expect(screen.queryByRole("listitem")).toBeNull();
  });

  it("[molecules.setting-row.no-error] has no error or invalid prop in its type, and sets no aria-invalid", () => {
    // @ts-expect-error a decision has no error slot
    render(<SettingRow label="A" error="no"><Switch /></SettingRow>);
    cleanup();
    // @ts-expect-error a decision is never invalid
    render(<SettingRow label="A" invalid><Switch /></SettingRow>);
    expect(screen.getByRole("switch").hasAttribute("aria-invalid")).toBe(false);
  });

  it("[molecules.setting-row.targets] sends ref, native attributes, className and data-testid to the root", () => {
    const ref = createRef<HTMLDivElement>();
    render(<SettingRow ref={ref} label="Sync" lang="ko" className="mine" data-testid="row"><Switch /></SettingRow>);
    const root = screen.getByTestId("row");
    expect(ref.current).toBe(root);
    expect(root.getAttribute("lang")).toBe("ko");
    expect(root.className).toContain("mine");
  });

  it("[molecules.setting-row.targets] sends the ref of the list to the ul", () => {
    const ref = createRef<HTMLUListElement>();
    render(<SettingRow.List ref={ref} className="mine" data-testid="list"><SettingRow label="A"><Switch /></SettingRow></SettingRow.List>);
    expect(ref.current).toBe(screen.getByTestId("list"));
    expect(ref.current!.className).toContain("mine");
  });
});
