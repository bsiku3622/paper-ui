import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";

import { Tabs, type TabsProps } from "../components/Tabs";
import { FormField } from "../primitives/field/FormField";
import { Selectable, type SelectableProps } from "../primitives/select/Selectable";
import { Checkbox } from "./Checkbox";
import { Field } from "./Field";
import { SegmentControl, type SegmentControlProps } from "./SegmentControl";
import { Slider } from "./Slider";
import { Switch } from "./Switch";
import { Textarea } from "./Textarea";

afterEach(cleanup);

describe("value and change names", () => {
  it("[atoms.values.change-names] a native DOM control reports a change with onChange(event), and the value is read from the event", () => {
    const slider = vi.fn();
    const field = vi.fn();
    const textarea = vi.fn();
    const checkbox = vi.fn();
    const toggle = vi.fn();
    render(
      <>
        <Slider aria-label="슬라이더" defaultValue={10} onChange={(event) => slider(event.currentTarget.value)} />
        <Field aria-label="필드" onChange={(event) => field(event.currentTarget.value)} />
        <Textarea aria-label="글" onChange={(event) => textarea(event.currentTarget.value)} />
        <Checkbox aria-label="체크" onChange={(event) => checkbox(event.currentTarget.checked)} />
        <Switch aria-label="스위치" onChange={(event) => toggle(event.currentTarget.checked)} />
      </>,
    );
    fireEvent.change(screen.getByRole("slider"), { target: { value: "40" } });
    fireEvent.change(screen.getByRole("textbox", { name: "필드" }), { target: { value: "a" } });
    fireEvent.change(screen.getByRole("textbox", { name: "글" }), { target: { value: "b" } });
    fireEvent.click(screen.getByRole("checkbox", { name: "체크" }));
    fireEvent.click(screen.getByRole("switch", { name: "스위치" }));
    expect(slider).toHaveBeenCalledWith("40");
    expect(field).toHaveBeenCalledWith("a");
    expect(textarea).toHaveBeenCalledWith("b");
    expect(checkbox).toHaveBeenCalledWith(true);
    expect(toggle).toHaveBeenCalledWith(true);
  });

  it("[atoms.values.change-names] a state control reports its value with onValueChange(value) and has no onChange", () => {
    const segment = vi.fn();
    const tab = vi.fn();
    render(
      <>
        <SegmentControl aria-label="기간" defaultValue="d" onValueChange={segment}>
          <SegmentControl.Item value="d">1일</SegmentControl.Item>
          <SegmentControl.Item value="w">7일</SegmentControl.Item>
        </SegmentControl>
        <Tabs defaultValue="a" onValueChange={tab}>
          <Tabs.List aria-label="구역">
            <Tabs.Tab value="a">하나</Tabs.Tab>
            <Tabs.Tab value="b">둘</Tabs.Tab>
          </Tabs.List>
        </Tabs>
      </>,
    );
    fireEvent.click(screen.getByRole("radio", { name: "7일" }));
    fireEvent.click(screen.getByRole("tab", { name: "둘" }));
    expect(segment).toHaveBeenCalledWith("w");
    expect(tab).toHaveBeenCalledWith("b");
    expectTypeOf<SegmentControlProps>().not.toHaveProperty("onChange");
    expectTypeOf<TabsProps>().not.toHaveProperty("onChange");
    expectTypeOf<SegmentControlProps["onValueChange"]>().toEqualTypeOf<((value: string) => void) | undefined>();
  });

  it("[atoms.values.change-names] a toggle reports its state with onSelectedChange(selected)", () => {
    const change = vi.fn();
    render(<Selectable onSelectedChange={change}>고정</Selectable>);
    fireEvent.click(screen.getByRole("button", { name: "고정" }));
    expect(change).toHaveBeenCalledWith(true);
    expectTypeOf<SelectableProps["onSelectedChange"]>().toEqualTypeOf<((selected: boolean) => void) | undefined>();
  });
});

describe("state controls and forms", () => {
  it("[atoms.segment-control.not-a-form-value] SegmentControl and Selectable add no entry to a form's FormData", () => {
    const view = render(
      <form>
        <SegmentControl aria-label="기간" defaultValue="w">
          <SegmentControl.Item value="d">1일</SegmentControl.Item>
          <SegmentControl.Item value="w">7일</SegmentControl.Item>
        </SegmentControl>
        <Selectable selected>고정</Selectable>
      </form>,
    );
    const form = view.container.querySelector("form") as HTMLFormElement;
    expect([...new FormData(form).keys()]).toEqual([]);
    expectTypeOf<SegmentControlProps>().not.toHaveProperty("name");
  });

  it("[atoms.names.optional-with-formfield] a Slider and a Checkbox take no name of their own and get it from the FormField label", () => {
    render(
      <>
        <FormField label="밝기"><Slider defaultValue={1} /></FormField>
        <FormField label="동의"><Checkbox /></FormField>
      </>,
    );
    expect(screen.getByRole("slider", { name: "밝기" })).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "동의" })).toBeTruthy();
  });
});
