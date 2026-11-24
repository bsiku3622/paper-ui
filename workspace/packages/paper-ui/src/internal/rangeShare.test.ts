import { describe, expect, it } from "vitest";

import { rangeShare } from "./measure";

describe("rangeShare", () => {
  it("is the position of the value in the range, kept between 0 and 1", () => {
    expect(rangeShare(25)).toBe(0.25);
    expect(rangeShare(5, 0, 10)).toBe(0.5);
    expect(rangeShare(-5, 0, 10)).toBe(0);
    expect(rangeShare(50, 0, 10)).toBe(1);
    expect(rangeShare(15, 10, 20)).toBe(0.5);
  });

  it("rests in the middle of the range without a value", () => {
    expect(rangeShare(undefined)).toBe(0.5);
    expect(rangeShare(undefined, 10, 20)).toBe(0.5);
  });

  it("is 0 for an empty or reversed range", () => {
    expect(rangeShare(5, 10, 10)).toBe(0);
    expect(rangeShare(5, 10, 0)).toBe(0);
  });

  it("is 0 where the value or a bound is not a number", () => {
    expect(rangeShare(Number.NaN)).toBe(0);
    expect(rangeShare(5, Number.NaN, 10)).toBe(0);
    expect(rangeShare(5, 0, Number.NaN)).toBe(0);
    expect(rangeShare(Infinity, 0, Infinity)).toBe(0);
  });

  it("keeps an infinite value at the end of the range", () => {
    expect(rangeShare(Infinity)).toBe(1);
    expect(rangeShare(-Infinity)).toBe(0);
  });

  it("follows the step the native thumb snaps to", () => {
    expect(rangeShare(55, 0, 100, 10)).toBe(0.6);
    expect(rangeShare(54, 0, 100, 10)).toBe(0.5);
    expect(rangeShare(17, 5, 105, 10)).toBe(0.1);
    expect(rangeShare(100, 0, 95, 10)).toBe(0.9473684210526315);
    expect(rangeShare(55.4, 0, 100, 0)).toBe(0.55);
    expect(rangeShare(55.4, 0, 100, -5)).toBe(0.55);
    expect(rangeShare(55.4, 0, 100, NaN)).toBeCloseTo(0.554, 10);
    expect(rangeShare(55, 0, 100)).toBe(0.55);
    expect(rangeShare(55.4, 0, 100)).toBe(0.55);
  });
});
