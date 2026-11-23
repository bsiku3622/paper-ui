import { describe, expect, it } from "vitest";

import { ELEVATION, castShadow, elevationStack, elevationStyle } from "./elevation-recipes";
import { ELEVATIONS } from "./layout";

describe("Elevation recipes", () => {
  it("[foundations.layout.elevation-table] gives every tier a z, a depth, a shadow and a position", () => {
    for (const part of [ELEVATION.z, ELEVATION.depth, ELEVATION.shadow, ELEVATION.position]) expect(Object.keys(part)).toEqual([...ELEVATIONS]);
  });

  it("[foundations.layout.elevation-table] casts no shadow where a tier has no depth, and the depth's layers where it has one", () => {
    for (const tier of ELEVATIONS) {
      const depth = ELEVATION.depth[tier];
      expect(ELEVATION.shadow[tier], tier).toBe(depth ? castShadow(depth) : "none");
    }
    expect(castShadow("inset").startsWith("inset ")).toBe(true);
    expect(castShadow("resting").startsWith("inset ")).toBe(false);
  });

  it("[foundations.layout.elevation-table] puts a rank above its tier by the nudge, and reads a tier's style from its own parts", () => {
    const [tier] = ELEVATIONS;
    expect(elevationStack(tier!).zIndex).toBe(ELEVATION.z[tier!]);
    expect(elevationStack(tier!, "2").zIndex).toBe(`calc(${ELEVATION.z[tier!]} + 2 * ${ELEVATION.nudge})`);
    for (const each of ELEVATIONS) expect(elevationStyle(each)).toEqual({ position: ELEVATION.position[each], zIndex: ELEVATION.z[each], boxShadow: ELEVATION.shadow[each] });
  });
});
