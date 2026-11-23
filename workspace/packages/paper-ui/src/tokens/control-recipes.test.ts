import { describe, expect, it } from "vitest";

import { CONTROL, CONTROL_ANATOMIES, CONTROL_ANATOMY_PRESET } from "./control-recipes";
import { CONTROL_SIZES } from "./control-sizes";
import { emittedDeclarations, resolveDp } from "./resolve-dp";
import { TYPOGRAPHY } from "./typography";

const resolvable = emittedDeclarations();
const bySize = (role: Record<string, string>) => CONTROL_SIZES.map((size) => resolveDp(role[size]!, resolvable));

describe("Control recipes", () => {
  it("[foundations.control.formulas] resolves where a Select's value stops and an input's line, for every size, to the values the docs record", () => {
    expect(bySize(CONTROL.select.paddingEnd)).toEqual([32, 34, 38, 42, 44]);
    expect(bySize(CONTROL.inputLine)).toEqual([20, 20, 20, 20, 20]);
  });

  it("[foundations.shape.control-table] resolves the insets and the textarea's block padding to the values the docs record", () => {
    expect(bySize(CONTROL.inset.input)).toEqual([8, 10, 12, 14, 16]);
    expect(bySize(CONTROL.area.paddingBlock)).toEqual([6, 8, 10, 12, 14]);
  });

  it("[foundations.control.formulas] gives every size a role and keeps the Select's end padding past its input inset", () => {
    for (const role of [CONTROL.inset.input, CONTROL.inset.button, CONTROL.select.paddingEnd, CONTROL.area.paddingBlock, CONTROL.inputLine]) {
      expect(Object.keys(role)).toEqual([...CONTROL_SIZES]);
    }
    const end = bySize(CONTROL.select.paddingEnd);
    const start = bySize(CONTROL.inset.input);
    CONTROL_SIZES.forEach((_, index) => expect(end[index]).toBeGreaterThan(start[index]!));
  });

  it("[foundations.control.formulas] points every typography anatomy at a preset that exists", () => {
    for (const anatomy of Object.keys(CONTROL_ANATOMY_PRESET)) {
      expect(CONTROL_ANATOMIES).toContain(anatomy);
      expect(Object.keys(TYPOGRAPHY.preset)).toContain(CONTROL_ANATOMY_PRESET[anatomy as keyof typeof CONTROL_ANATOMY_PRESET]);
    }
  });
});
