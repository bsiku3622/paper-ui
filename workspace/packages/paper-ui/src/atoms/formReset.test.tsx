import type { ReactElement } from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { sliderShareProperty } from "../primitives/paint/recipes.css";
import { Checkbox } from "./Checkbox";
import { Field } from "./Field";
import { Radio } from "./Radio";
import { Select } from "./Select";
import { Slider } from "./Slider";
import { Switch } from "./Switch";
import { Textarea } from "./Textarea";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

type Case = {
  name: string;
  tag: string;
  element: ReactElement;
  change: () => void;
  changed: () => void;
  reset: () => void;
};

const control = () => screen.getByLabelText("c") as HTMLInputElement;
const clear = () => screen.queryByRole("button", { name: "Clear" });
const share = () => control().style.getPropertyValue(sliderShareProperty);
const trigger = () => screen.getByRole("combobox");

const cases: Case[] = [
  {
    name: "Field (clearable, with a default)",
    tag: "[atoms.field.actions]",
    element: <Field aria-label="c" clearable defaultValue="start" />,
    change: () => fireEvent.change(control(), { target: { value: "typed" } }),
    changed: () => {
      expect(control().value).toBe("typed");
      expect(clear()).not.toBeNull();
    },
    reset: () => {
      expect(control().value).toBe("start");
      expect(clear()).not.toBeNull();
    },
  },
  {
    name: "Field (clearable, without a default)",
    tag: "[atoms.field.actions]",
    element: <Field aria-label="c" clearable />,
    change: () => fireEvent.change(control(), { target: { value: "typed" } }),
    changed: () => expect(clear()).not.toBeNull(),
    reset: () => {
      expect(control().value).toBe("");
      expect(clear()).toBeNull();
    },
  },
  {
    name: "Slider",
    tag: "[atoms.slider.form-reset]",
    element: <Slider aria-label="c" defaultValue={20} />,
    change: () => fireEvent.change(control(), { target: { value: "80" } }),
    changed: () => {
      expect(control().value).toBe("80");
      expect(share()).toBe("0.8");
    },
    reset: () => {
      expect(control().value).toBe("20");
      expect(share()).toBe("0.2");
    },
  },
  {
    name: "Textarea",
    tag: "[atoms.contract.axes]",
    element: <Textarea aria-label="c" defaultValue="start" />,
    change: () => fireEvent.change(control(), { target: { value: "typed" } }),
    changed: () => expect(control().value).toBe("typed"),
    reset: () => expect(control().value).toBe("start"),
  },
  {
    name: "Checkbox",
    tag: "[atoms.mark.roles]",
    element: <Checkbox aria-label="c" defaultChecked />,
    change: () => fireEvent.click(control()),
    changed: () => expect(control().checked).toBe(false),
    reset: () => expect(control().checked).toBe(true),
  },
  {
    name: "Switch",
    tag: "[atoms.mark.roles]",
    element: <Switch aria-label="c" />,
    change: () => fireEvent.click(control()),
    changed: () => expect(screen.getByRole("switch", { checked: true })).toBe(control()),
    reset: () => expect(screen.getByRole("switch", { checked: false })).toBe(control()),
  },
  {
    name: "Radio",
    tag: "[atoms.mark.roles]",
    element: (
      <>
        <Radio name="plan" value="free" aria-label="Free" defaultChecked />
        <Radio name="plan" value="pro" aria-label="c" />
      </>
    ),
    change: () => fireEvent.click(control()),
    changed: () => {
      expect(control().checked).toBe(true);
      expect((screen.getByRole("radio", { name: "Free" }) as HTMLInputElement).checked).toBe(false);
    },
    reset: () => {
      expect(control().checked).toBe(false);
      expect((screen.getByRole("radio", { name: "Free" }) as HTMLInputElement).checked).toBe(true);
    },
  },
  {
    name: "Select",
    tag: "[atoms.select.native-form]",
    element: <Select aria-label="x" defaultValue="b"><Select.Option value="a">A</Select.Option><Select.Option value="b">B</Select.Option></Select>,
    change: () => {
      fireEvent.click(trigger());
      fireEvent.click(within(screen.getByRole("listbox")).getByRole("option", { name: "A" }));
    },
    changed: () => expect(trigger().textContent).toBe("A"),
    reset: () => {
      expect(trigger().textContent).toBe("B");
      expect((trigger().parentElement!.querySelector("select") as HTMLSelectElement).value).toBe("b");
    },
  },
];

describe("form reset", () => {
  it.each(cases)("$tag $name returns to its default, in the DOM value and in what is painted, when its form resets", ({ element, change, changed, reset }) => {
    vi.useFakeTimers();
    render(<form aria-label="form">{element}</form>);
    change();
    changed();
    act(() => (screen.getByRole("form") as HTMLFormElement).reset());
    act(() => vi.runAllTimers());
    reset();
  });
});
