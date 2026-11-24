import { expect, type Locator, type Page } from "@playwright/test";

import { accentProfile } from "../../packages/paper-ui/src/tokens/color-recipes";
import type { Accent, Variant } from "../../packages/paper-ui/src/tokens";

export type Style = Record<string, string>;

export const expectStyle = async (target: Locator, expected: Style) => {
  const keys = Object.keys(expected);
  // Controls transition between states, so a value read right after a click can still be on its way.
  await expect
    .poll(
      () =>
        target.evaluate((element, expected) => {
          const probe = document.createElement("span");
          element.parentElement!.append(probe);
          Object.assign(probe.style, expected);
          const own = getComputedStyle(element) as unknown as Record<string, string>;
          const reference = getComputedStyle(probe) as unknown as Record<string, string>;
          const result = Object.keys(expected).map((key) => ({ key, own: own[key], reference: reference[key] })).filter((row) => row.own !== row.reference);
          probe.remove();
          return result;
        }, expected),
      { message: JSON.stringify(keys) },
    )
    .toEqual([]);
};

export const profile = (accent: Accent, variant: Variant): Style => {
  const spec = accentProfile(accent, variant);
  return { backgroundColor: spec.face, color: spec.ink, borderTopColor: spec.border };
};

export const resolved = (page: Page, value: string) =>
  page.evaluate((value) => {
    const probe = document.createElement("i");
    probe.style.color = value;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, value);

export const style = (target: Locator, ...keys: string[]) =>
  target.evaluate((element, keys) => {
    const computed = getComputedStyle(element) as unknown as Record<string, string>;
    return Object.fromEntries(keys.map((key) => [key, computed[key]!]));
  }, keys);

export const tint = (color: string): Style => ({ backgroundImage: `linear-gradient(${color}, ${color})` });

export const hoverTint = (accent: Accent, variant: Variant) => {
  const { hover } = accentProfile(accent, variant);
  if (!("tint" in hover)) throw new Error(`${variant} answers a hover by its border`);
  return hover.tint;
};
