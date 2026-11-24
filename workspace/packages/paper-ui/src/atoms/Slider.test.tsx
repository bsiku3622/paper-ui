import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { sliderOriginPaint, sliderOriginProperty, sliderShareProperty } from "../primitives/paint/recipes.css";
import { FormField } from "../primitives/field/FormField";
import { Slider } from "./Slider";

afterEach(cleanup);

const share = (input: HTMLElement) => input.style.getPropertyValue(sliderShareProperty);

describe("Slider", () => {
  it("[atoms.slider.origin] with an origin the fill spans from the origin's place to the value, and without one it starts at min", () => {
    const { rerender } = render(<Slider aria-label="밝기" min={-100} max={100} value={-40} origin={0} onChange={() => {}} />);
    const input = screen.getByRole("slider");
    expect(input.style.getPropertyValue(sliderOriginProperty)).toBe("0.5");
    expect(share(input)).toBe("0.3");
    expect(input.className.split(" ")).toContain(sliderOriginPaint);
    rerender(<Slider aria-label="밝기" min={-100} max={100} value={-40} onChange={() => {}} />);
    expect(input.style.getPropertyValue(sliderOriginProperty)).toBe("");
    expect(input.className.split(" ")).not.toContain(sliderOriginPaint);
  });

  it("[atoms.slider.native] is the native range: the role, the bounds and the value are the browser's", () => {
    render(<Slider aria-label="예산" min={0} max={200} step={10} defaultValue={50} />);
    const input = screen.getByRole("slider", { name: "예산" }) as HTMLInputElement;
    expect(input.type).toBe("range");
    expect(input.min).toBe("0");
    expect(input.max).toBe("200");
    expect(input.step).toBe("10");
    expect(input.value).toBe("50");
  });

  it("[atoms.slider.fill] on a step the fill follows the value the thumb snaps to, from a default, a controlled value and an origin", () => {
    render(<Slider aria-label="a" min={0} max={100} step={10} defaultValue={55} origin={34} />);
    const input = screen.getByRole("slider");
    expect(share(input)).toBe("0.6");
    expect(input.style.getPropertyValue(sliderOriginProperty)).toBe("0.3");
    cleanup();
    render(<Slider aria-label="a" min={0} max={100} step={10} value={42} onChange={() => {}} />);
    expect(share(screen.getByRole("slider"))).toBe("0.4");
  });

  it("[atoms.slider.fill] fills as far as the value stands, starts in the middle when it has none, and follows a change", () => {
    const { rerender } = render(<Slider aria-label="a" />);
    const input = screen.getByRole("slider");
    expect(share(input)).toBe("0.5");
    rerender(<Slider aria-label="a" value={25} onChange={() => {}} />);
    expect(share(input)).toBe("0.25");
    cleanup();
    render(<Slider aria-label="b" defaultValue={10} />);
    const free = screen.getByRole("slider") as HTMLInputElement;
    expect(share(free)).toBe("0.1");
    fireEvent.change(free, { target: { value: "80" } });
    expect(share(free)).toBe("0.8");
  });

  it("[atoms.slider.fill] keeps the fill inside the track when the value is out of range, and calls the caller first", () => {
    const onChange = vi.fn();
    render(<Slider aria-label="c" value={300} onChange={onChange} />);
    const input = screen.getByRole("slider");
    expect(share(input)).toBe("1");
    fireEvent.change(input, { target: { value: "10" } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("[atoms.slider.form-reset] draws its fill from the reset value when its form resets", () => {
    vi.useFakeTimers();
    render(<form aria-label="form"><Slider aria-label="v" defaultValue={20} /></form>);
    const input = screen.getByRole("slider") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "80" } });
    expect(share(input)).toBe("0.8");
    act(() => (screen.getByRole("form") as HTMLFormElement).reset());
    act(() => vi.runAllTimers());
    expect(input.value).toBe("20");
    expect(share(input)).toBe("0.2");
    vi.useRealTimers();
  });

  it("[atoms.slider.native] takes its relations and its error from a FormField like the other inputs", () => {
    render(<FormField label="값" invalid><Slider defaultValue={1} /></FormField>);
    const input = screen.getByRole("slider", { name: "값" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("data-status")).toBe("error");
  });

  it("[atoms.slider.commit] tells the final number once when a change is finished, while onChange keeps firing as it moves", () => {
    const move = vi.fn();
    const commit = vi.fn();
    render(<Slider aria-label="a" defaultValue={10} onChange={move} onValueCommit={commit} />);
    const input = screen.getByRole("slider") as HTMLInputElement;
    fireEvent.input(input, { target: { value: "20" } });
    fireEvent.input(input, { target: { value: "30" } });
    expect(move).toHaveBeenCalledTimes(2);
    expect(commit).not.toHaveBeenCalled();
    fireEvent.change(input);
    expect(commit).toHaveBeenCalledTimes(1);
    expect(commit).toHaveBeenCalledWith(30);
  });

  it("[atoms.slider.commit] follows the latest callback and reads a controlled value's number", () => {
    const first = vi.fn();
    const second = vi.fn();
    const view = render(<Slider aria-label="a" value={5} onChange={() => {}} onValueCommit={first} />);
    view.rerender(<Slider aria-label="a" value={5} onChange={() => {}} onValueCommit={second} />);
    fireEvent.change(screen.getByRole("slider"));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(5);
  });
});
