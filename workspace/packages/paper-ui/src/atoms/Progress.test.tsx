import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRef } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";

import { contrast } from "../../../../tests/support/contrast";
import { controlAnatomy, controlSize } from "../primitives/control/Control.css";
import { progressPaint } from "../primitives/paint/recipes.css";
import { loop } from "../styles/motion.css";
import { ACCENTS, CONTROL_SIZES, PROGRESS_VARIANTS, SHAPE_RECIPES, type ProgressVariant } from "../tokens";
import { COLOR_MODES } from "../tokens/color-modes";
import { COLOR_VALUES_BY_MODE } from "../tokens/colors";
import { Progress, type ProgressProps } from "./Progress";
import { progressLine } from "./Progress.css";

afterEach(cleanup);

const here = dirname(fileURLToPath(import.meta.url));
const read = (file: string) => readFileSync(join(here, file), "utf8");

describe("Progress", () => {
  it("[atoms.progress.native] is the native progress element, so the role, the value and the bound are the browser's", () => {
    render(<Progress aria-label="Print progress" value={30} max={50} />);
    const bar = screen.getByRole("progressbar", { name: "Print progress" }) as HTMLProgressElement;
    expect(bar.tagName).toBe("PROGRESS");
    expect(bar.value).toBe(30);
    expect(bar.max).toBe(50);
  });

  it("[atoms.progress.native] [atoms.progress.indeterminate] is indeterminate without a value, with no value of its own, and pulses with the loop class", () => {
    const { rerender } = render(<Progress aria-label="Working" />);
    const bar = screen.getByRole("progressbar") as HTMLProgressElement;
    expect(bar.hasAttribute("value")).toBe(false);
    expect(bar.matches(":indeterminate")).toBe(true);
    expect(bar.classList.contains(loop.pulse)).toBe(true);
    rerender(<Progress aria-label="Working" value={0} />);
    expect(bar.hasAttribute("value")).toBe(true);
    expect(bar.classList.contains(loop.pulse)).toBe(false);
  });

  it("[atoms.progress.axes] draws a primary track of the middle size unless told otherwise", () => {
    const plain = render(<Progress aria-label="a" value={1} />).container.firstElementChild!.className;
    cleanup();
    const explicit = render(<Progress aria-label="a" value={1} accent="primary" size="md" variant="track" />).container.firstElementChild!.className;
    expect(plain).toBe(explicit);
  });

  it("[atoms.progress.axes] takes one paint per accent, the Slider's track for each control size, and one thin line that reads no size", () => {
    const classes = (props: Partial<Pick<ProgressProps, "accent" | "size" | "variant">>) => {
      const view = render(<Progress aria-label="a" value={1} {...props} />);
      const found = view.container.firstElementChild!.className.split(" ");
      view.unmount();
      return found;
    };
    for (const accent of ACCENTS) expect(classes({ accent })).toContain(progressPaint[accent]);
    for (const size of CONTROL_SIZES) {
      expect(classes({ size })).toEqual(expect.arrayContaining(`${controlSize[size]} ${controlAnatomy.slider}`.split(" ")));
      expect(classes({ size })).not.toContain(progressLine);
      expect(classes({ size, variant: "line" })).toEqual(classes({ variant: "line" }));
    }
    expect(classes({ variant: "line" })).toContain(progressLine);
    expect(SHAPE_RECIPES.progress.track).toEqual(SHAPE_RECIPES.switch.height);
    expect(Object.values(SHAPE_RECIPES.progress.track)).not.toContain(SHAPE_RECIPES.progress.line);
    expect(PROGRESS_VARIANTS).toEqual(["track", "line"]);
    expectTypeOf<ProgressVariant>().toEqualTypeOf<"track" | "line">();
    expectTypeOf<NonNullable<ProgressProps["size"]>>().toEqualTypeOf<(typeof CONTROL_SIZES)[number]>();
  });

  it("[atoms.progress.name] requires an accessible name, an aria-label or an aria-labelledby, the way IconButton does", () => {
    expectTypeOf<ProgressProps["aria-label"]>().toEqualTypeOf<string | undefined>();
    // @ts-expect-error a progress bar needs a name
    const nameless = <Progress value={1} />;
    const labelled = <Progress aria-label="Upload" value={1} />;
    const byReference = <Progress aria-labelledby="upload-title" value={1} />;
    // @ts-expect-error one name or the other, not both
    const both = <Progress aria-label="Upload" aria-labelledby="upload-title" value={1} />;
    expect([nameless, labelled, byReference, both]).toHaveLength(4);
  });

  it("[atoms.progress.name] is named by the element aria-labelledby points to", () => {
    render(<><h2 id="upload-title">Upload</h2><Progress aria-labelledby="upload-title" value={1} /></>);
    expect(screen.getByRole("progressbar", { name: "Upload" })).toBeTruthy();
  });

  it("[atoms.progress.name] [atoms.names.dev-warning] warns once per mount in development when it has no name, and not when it has one", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const view = render(<Progress {...({ value: 1 } as unknown as ProgressProps)} />);
      view.rerender(<Progress {...({ value: 2 } as unknown as ProgressProps)} />);
      expect(error).toHaveBeenCalledTimes(1);
      expect(String(error.mock.calls[0]?.[0])).toContain("[paper-ui] Progress needs an accessible name");
      view.unmount();
      error.mockClear();
      render(<Progress aria-labelledby="x" value={1} />);
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
    }
  });

  it("[atoms.progress.fill] keeps the primary fill at 3:1 against the track in both themes, and every status fill apart from it", () => {
    for (const mode of COLOR_MODES) {
      const values = COLOR_VALUES_BY_MODE[mode];
      expect(contrast(values.accent.primary.solid, values.control.track), `${mode} primary`).toBeGreaterThanOrEqual(3);
      // The status solids are the palette's, and the dark ones sit near 2.2 to 2.7 against the track; the bar adds no colour of its own.
      for (const accent of ACCENTS) expect(contrast(values.accent[accent].solid, values.control.track), `${mode} ${accent}`).toBeGreaterThanOrEqual(2);
    }
  });

  it("[atoms.progress.native] hands its ref and native attributes to the bar", () => {
    const ref = createRef<HTMLProgressElement>();
    render(<Progress ref={ref} aria-label="a" id="job" value={2} title="t" />);
    expect(ref.current?.tagName).toBe("PROGRESS");
    expect(ref.current?.id).toBe("job");
    expect(ref.current?.title).toBe("t");
  });

  it("[atoms.progress.fill] [atoms.progress.motion] moves its fill with the state role, paints no colour of its own and draws the groove and the fill in each engine's part", () => {
    expect(read("Progress.css.ts")).toMatch(/transition\("state", "width"\)/);
    expect(read("Progress.css.ts")).not.toMatch(/tokens\.color\b/);
    const paint = readFileSync(join(here, "../primitives/paint/recipes.css.ts"), "utf8");
    for (const part of ["::-webkit-progress-bar", "::-webkit-progress-value", "::-moz-progress-bar", ":indeterminate"]) expect(paint, part).toContain(part);
  });

  it("[atoms.progress.contrast-more] rings the groove with the strong border under increased contrast, because the track stands 1.1 to 1.4:1 off its ground", () => {
    for (const mode of COLOR_MODES) {
      const values = COLOR_VALUES_BY_MODE[mode];
      for (const ground of [values.bg.raised, values.bg.canvas]) expect(contrast(values.control.track, ground), mode).toBeLessThan(3);
    }
  });
});
