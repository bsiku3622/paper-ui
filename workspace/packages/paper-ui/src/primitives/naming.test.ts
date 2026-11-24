import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import type { ComponentProps } from "react";
import { describe, expect, it } from "vitest";

import type { Calendar } from "../components/Calendar";
import type { DatePicker } from "../components/DatePicker";
import type { DateRangePicker } from "../components/DateRangePicker";
import type { RangeCalendar } from "../components/RangeCalendar";

const source = join(dirname(fileURLToPath(import.meta.url)), "..");

const sources = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "internal" ? [] : sources(path);
    return /\.tsx?$/.test(name) && !/\.test\./.test(name) ? [path] : [];
  });

describe("input prop names", () => {
  it("[primitives.naming.is-date-unavailable] still takes isDateUnavailable on the four date components", () => {
    const accepts: [ComponentProps<typeof Calendar>, ComponentProps<typeof RangeCalendar>, ComponentProps<typeof DatePicker>, ComponentProps<typeof DateRangePicker>] = [
      { isDateUnavailable: () => false },
      { isDateUnavailable: () => false },
      { isDateUnavailable: () => false },
      { isDateUnavailable: () => false },
    ];
    expect(accepts).toHaveLength(4);
  });

  it("[primitives.naming.is-date-unavailable] is the only input prop that starts with is or should", () => {
    const found = sources(source).flatMap((file) =>
      readFileSync(file, "utf8").split("\n").flatMap((line) => {
        const name = /^\s+(?:readonly )?((?:is|should)[A-Z]\w*)\?:/.exec(line)?.[1];
        return name ? [`${relative(source, file)}:${name}`] : [];
      }),
    );
    expect(found).toEqual(["components/Calendar.tsx:isDateUnavailable"]);
  });
});
