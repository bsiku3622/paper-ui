import { expect, test } from "@playwright/test";

import { SHAPE_SOURCE } from "../../packages/paper-ui/src/tokens/shape";
import { px } from "../support/geometry";
import { openHarness } from "../support/harness";

test.skip(({ contextOptions }) => contextOptions.forcedColors !== "active", "forced colours are emulated only by chromium-forced-colors");

test("[molecules.avatar.paint] under forced colours the neutral and an accent avatar keep a visible solid border, one stroke wide", async ({ page }) => {
  await openHarness(page, "molecules", { part: "avatar" });
  const canvas = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = "Canvas";
    document.body.append(probe);
    const resolved = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return resolved;
  });
  for (const id of ["avatar-md", "avatar-accent-info"]) {
    const line = await page.getByTestId(id).evaluate((element) => {
      const style = getComputedStyle(element);
      return { width: style.borderTopWidth, style: style.borderTopStyle, color: style.borderTopColor };
    });
    expect(line, id).toMatchObject({ width: px(SHAPE_SOURCE.stroke.border), style: "solid" });
    expect(line.color, id).not.toBe(canvas);
    expect(line.color, id).not.toBe("rgba(0, 0, 0, 0)");
  }
});
