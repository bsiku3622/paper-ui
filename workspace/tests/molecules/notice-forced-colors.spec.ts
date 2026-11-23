import { expect, test } from "@playwright/test";

import { NOTICE_TONES } from "../../packages/paper-ui/src/tokens/colors";
import { SHAPE_SOURCE } from "../../packages/paper-ui/src/tokens/shape";
import { px } from "../support/geometry";
import { openHarness } from "../support/harness";

test.skip(({ contextOptions }) => contextOptions.forcedColors !== "active", "forced colours are emulated only by chromium-forced-colors");

test("[molecules.notice.paint] under forced colours every tone keeps a visible solid border, one stroke wide", async ({ page }) => {
  await openHarness(page, "molecules", { part: "notice" });
  const canvas = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = "Canvas";
    document.body.append(probe);
    const resolved = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return resolved;
  });
  for (const tone of NOTICE_TONES) {
    const line = await page.getByTestId(`notice-${tone}`).evaluate((element) => {
      const style = getComputedStyle(element);
      return { width: style.borderTopWidth, style: style.borderTopStyle, color: style.borderTopColor };
    });
    expect(line, tone).toMatchObject({ width: px(SHAPE_SOURCE.stroke.border), style: "solid" });
    expect(line.color, tone).not.toBe(canvas);
    expect(line.color, tone).not.toBe("rgba(0, 0, 0, 0)");
  }
});
