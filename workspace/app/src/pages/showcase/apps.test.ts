import { describe, expect, it } from "vitest";

import { APPS } from "../../../../demos/src/apps/registry";
import { SHOWCASE_APPS } from "./apps";

describe("showcase apps", () => {
  it("lists the launcher's apps after Arcfield, in the same order", () => {
    expect(SHOWCASE_APPS.map((app) => app.id)).toEqual(["arcfield", ...APPS.map((app) => app.id)]);
  });
});
