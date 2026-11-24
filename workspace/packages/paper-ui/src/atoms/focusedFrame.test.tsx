import type { ReactElement } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Checkbox } from "./Checkbox";
import { Radio } from "./Radio";
import { Select } from "./Select";
import { Slider } from "./Slider";
import { Switch } from "./Switch";

afterEach(cleanup);

const frames: { name: string; element: ReactElement }[] = [
  { name: "Slider", element: <Slider aria-label="c" /> },
  { name: "Checkbox", element: <Checkbox aria-label="c" /> },
  { name: "Switch", element: <Switch aria-label="c" /> },
  { name: "Radio", element: <Radio name="r" value="a" aria-label="c" /> },
];

describe("input frames carry data-focused", () => {
  it.each(frames)("[atoms.focus.ring] $name carries data-focused while it has focus, by the keyboard and by a pointer", ({ element }) => {
    render(element);
    const input = screen.getByLabelText("c");
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => input.focus());
    expect(input.getAttribute("data-focused")).toBe("true");
    expect(input.getAttribute("data-focus-visible")).toBe("true");
    act(() => input.blur());
    expect(input.hasAttribute("data-focused")).toBe(false);

    fireEvent.pointerDown(input);
    act(() => input.focus());
    expect(input.getAttribute("data-focused")).toBe("true");
    expect(input.hasAttribute("data-focus-visible")).toBe(false);
  });
});

describe("a pointer's focus on a Select", () => {
  it("[atoms.focus.ring] gives the wrapper data-focused and no data-focus-visible", () => {
    render(<Select aria-label="s"><Select.Option value="a">A</Select.Option></Select>);
    const button = screen.getByRole("combobox");
    fireEvent.pointerDown(button);
    act(() => button.focus());
    const wrapper = button.parentElement!;
    expect(wrapper.getAttribute("data-focused")).toBe("true");
    expect(wrapper.hasAttribute("data-focus-visible")).toBe(false);
  });
});
