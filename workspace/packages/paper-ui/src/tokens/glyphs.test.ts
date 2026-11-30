import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { GLYPH_PATHS, GLYPHS } from "./glyphs";

type Point = readonly [number, number];

const STEPS = 32;
const TOKEN = /[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g;

const along = (count: number, at: (t: number) => Point): Point[] => Array.from({ length: count + 1 }, (_, step) => at(step / count));

const cubic = (p0: Point, p1: Point, p2: Point, p3: Point) => along(STEPS, (t) => {
  const s = 1 - t;
  return [s ** 3 * p0[0] + 3 * s * s * t * p1[0] + 3 * s * t * t * p2[0] + t ** 3 * p3[0], s ** 3 * p0[1] + 3 * s * s * t * p1[1] + 3 * s * t * t * p2[1] + t ** 3 * p3[1]];
});

const quadratic = (p0: Point, p1: Point, p2: Point) => along(STEPS, (t) => {
  const s = 1 - t;
  return [s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]];
});

// The SVG endpoint-to-centre conversion; an arc's reach is not at its ends.
const arc = (from: Point, radii: Point, degrees: number, large: boolean, sweep: boolean, to: Point): Point[] => {
  let [rx, ry] = [Math.abs(radii[0]), Math.abs(radii[1])];
  if (rx === 0 || ry === 0) return [to];
  const phi = (degrees * Math.PI) / 180;
  const [cos, sin] = [Math.cos(phi), Math.sin(phi)];
  const [dx, dy] = [(from[0] - to[0]) / 2, (from[1] - to[1]) / 2];
  const [x1, y1] = [cos * dx + sin * dy, -sin * dx + cos * dy];
  const lambda = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
  if (lambda > 1) [rx, ry] = [rx * Math.sqrt(lambda), ry * Math.sqrt(lambda)];
  const numerator = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
  const root = Math.sqrt(Math.max(0, numerator / (rx * rx * y1 * y1 + ry * ry * x1 * x1))) * (large === sweep ? -1 : 1);
  const [cx1, cy1] = [(root * rx * y1) / ry, (-root * ry * x1) / rx];
  const [cx, cy] = [cos * cx1 - sin * cy1 + (from[0] + to[0]) / 2, sin * cx1 + cos * cy1 + (from[1] + to[1]) / 2];
  const angle = (ux: number, uy: number, vx: number, vy: number) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const start = angle(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry);
  let delta = angle((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
  if (!sweep && delta > 0) delta -= 2 * Math.PI;
  if (sweep && delta < 0) delta += 2 * Math.PI;
  return along(STEPS, (t) => {
    const theta = start + delta * t;
    return [cx + rx * Math.cos(theta) * cos - ry * Math.sin(theta) * sin, cy + rx * Math.cos(theta) * sin + ry * Math.sin(theta) * cos];
  });
};

const pointsOf = (d: string): Point[] => {
  const tokens = d.match(TOKEN) ?? [];
  const points: Point[] = [];
  let index = 0;
  let command = "";
  let at: Point = [0, 0];
  let start: Point = [0, 0];
  let control: Point | null = null;
  const take = () => Number(tokens[index++]);
  const pair = (relative: boolean): Point => {
    const [x, y] = [take(), take()];
    return relative ? [at[0] + x, at[1] + y] : [x, y];
  };
  while (index < tokens.length) {
    if (/^[a-zA-Z]$/.test(tokens[index]!)) command = tokens[index++]!;
    const relative = command === command.toLowerCase();
    const kind = command.toUpperCase();
    let next: Point = at;
    let nextControl: Point | null = null;
    if (kind === "M") {
      next = pair(relative);
      start = next;
      points.push(next);
      command = relative ? "l" : "L";
    } else if (kind === "L") {
      next = pair(relative);
      points.push(next);
    } else if (kind === "H") {
      next = [take() + (relative ? at[0] : 0), at[1]];
      points.push(next);
    } else if (kind === "V") {
      next = [at[0], take() + (relative ? at[1] : 0)];
      points.push(next);
    } else if (kind === "C" || kind === "S") {
      const first: Point = kind === "C" ? pair(relative) : control ? [2 * at[0] - control[0], 2 * at[1] - control[1]] : at;
      const second = pair(relative);
      next = pair(relative);
      points.push(...cubic(at, first, second, next));
      nextControl = second;
    } else if (kind === "Q" || kind === "T") {
      const middle: Point = kind === "Q" ? pair(relative) : control ? [2 * at[0] - control[0], 2 * at[1] - control[1]] : at;
      next = pair(relative);
      points.push(...quadratic(at, middle, next));
      nextControl = middle;
    } else if (kind === "A") {
      const radii: Point = [take(), take()];
      const [degrees, large, sweep] = [take(), take(), take()];
      next = pair(relative);
      points.push(...arc(at, radii, degrees, large === 1, sweep === 1, next));
    } else if (kind === "Z") {
      next = start;
      if (index < tokens.length && !/^[a-zA-Z]$/.test(tokens[index]!)) throw new Error("a number cannot follow Z");
    } else {
      throw new Error(`unknown path command ${command}`);
    }
    at = next;
    control = nextControl;
  }
  return points;
};

const reach = (points: Point[]) => {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
};

const here = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(here, "..");
const walk = (dir: string): string[] => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});

describe("the glyph table", () => {
  it("[primitives.icon.glyph-grid] names each glyph in lowercase kebab-case and gives it one path that starts with a move", () => {
    expect(GLYPHS.length).toBeGreaterThan(0);
    for (const glyph of GLYPHS) {
      expect(glyph).toMatch(/^[a-z]+(?:-[a-z]+)*$/);
      expect(typeof GLYPH_PATHS[glyph], glyph).toBe("string");
      expect(GLYPH_PATHS[glyph], glyph).toMatch(/^M/);
    }
  });

  it("[primitives.icon.glyph-grid] keeps every glyph two units inside the 24 grid, curves and arcs included", () => {
    for (const glyph of GLYPHS) {
      const { minX, maxX, minY, maxY } = reach(pointsOf(GLYPH_PATHS[glyph]));
      expect(Math.min(minX, minY), glyph).toBeGreaterThanOrEqual(2 - 1e-6);
      expect(Math.max(maxX, maxY), glyph).toBeLessThanOrEqual(22 + 1e-6);
    }
  });

  it("[primitives.icon.glyph-grid] measures the reach of a curve and an arc, not only their ends", () => {
    const circle = reach(pointsOf("M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0"));
    expect(circle.minY).toBeCloseTo(3.5, 1);
    expect(circle.maxY).toBeCloseTo(20.5, 1);
    expect(reach(pointsOf("M4 12C4 4 20 4 20 12")).minY).toBeCloseTo(6, 5);
    expect(reach(pointsOf("M4 12Q12 0 20 12")).minY).toBeCloseTo(6, 5);
    expect(reach(pointsOf("M1 1h3v3zm10 10l2 2")).maxX).toBe(13);
  });

  it("[primitives.icon.glyph-table] draws every glyph of the package from the table, with no path data, path or shape element anywhere else", () => {
    const files = walk(SOURCE).filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file) && relative(SOURCE, file) !== join("tokens", "glyphs.ts"));
    expect(files.length).toBeGreaterThan(100);
    for (const file of files) {
      const name = relative(SOURCE, file);
      const text = readFileSync(file, "utf8");
      expect(text, name).not.toMatch(/<(?:circle|ellipse|line|polyline|polygon|rect)\b/);
      expect(text, name).not.toMatch(/["'`]\s*[Mm]\s*-?\.?\d/);
      if (name !== join("primitives", "Icon.tsx")) expect(text, name).not.toMatch(/<path\b/);
    }
    expect(readFileSync(join(SOURCE, "primitives", "Icon.tsx"), "utf8").match(/<path\b[^>]*>/g)).toEqual(["<path d={GLYPH_PATHS[glyph]} />"]);
  });
});
