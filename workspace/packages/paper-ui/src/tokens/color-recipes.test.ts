import { describe, expect, it } from "vitest";

import { contrast, over } from "../../../../tests/support/contrast";
import { paintClass } from "../primitives/paint/Paint";
import { accentVariantClass } from "../styles/color.css";
import { COLOR_MODES, type ColorMode } from "./color-modes";
import { ACCENTS, COLOR_VALUES_BY_MODE, STATUSES, STATUS_EXCEPTIONS, SYSTEM_COLORS } from "./colors";
import { FILLABLE_VARIANTS, INPUT_VARIANTS, SELECTABLE_VARIANTS, VARIANTS, VARIANT_RECIPE, accentProfile, itemProfile, markForcedProfile, markProfile, outlinedControlProfile, type Variant } from "./color-recipes";
import { pathToCssVar, walkValues } from "./helpers";
import { tokens } from "./index";

describe("accent profile", () => {
  it("[foundations.color.profile-fields] gives every accent × variant a face, an ink and a border", () => {
    for (const accent of ACCENTS) {
      for (const variant of VARIANTS) {
        const profile = accentProfile(accent, variant);
        expect(profile.face, `${accent} ${variant}`).toEqual(expect.any(String));
        expect(profile.ink, `${accent} ${variant}`).toEqual(expect.any(String));
        expect(profile.border, `${accent} ${variant}`).toEqual(expect.any(String));
      }
    }
  });

  it("[foundations.color.profile-shape] [foundations.color.profile-fields] carries exactly the fields the profile declares, with none of the dead hover fields", () => {
    for (const accent of ACCENTS) {
      for (const variant of VARIANTS) {
        const keys = Object.keys(accentProfile(accent, variant)).sort();
        expect(keys, `${accent} ${variant}`).toEqual((SELECTABLE_VARIANTS as readonly string[]).includes(variant) ? ["border", "borderStyle", "face", "hover", "ink", "selected"] : ["border", "borderStyle", "face", "hover", "ink"]);
      }
    }
  });

  it("[foundations.color.profile-shape] [foundations.color.profile-fields] gives each variant exactly one hover expression: a tint or a border", () => {
    for (const accent of ACCENTS) {
      for (const variant of VARIANTS) {
        const { hover } = accentProfile(accent, variant);
        expect(Object.keys(hover), `${accent} ${variant}`).toHaveLength(1);
        expect("tint" in hover !== "border" in hover, `${accent} ${variant}`).toBe(true);
        expect("tint" in hover, `${accent} ${variant}`).toBe(VARIANT_RECIPE[variant].hover === "tint");
      }
    }
  });
});

describe("muted color profile", () => {
  it("[foundations.color.profile-shape] keeps the ghost surface and uses the selected accent's subtle tone", () => {
    for (const accent of ACCENTS) {
      const profile = accentProfile(accent, "muted");

      expect(profile.face).toBe("transparent");
      expect(profile.ink).toBe(tokens.color.accent[accent].subtle);
      expect(profile.border).toBe("transparent");
      expect(profile.hover).toEqual({ tint: tokens.color.interaction.bgHover.onSurface });
    }
  });

  it("[foundations.color.profile-shape] draws the neutral line over no face of its own for every hairline accent", () => {
    for (const accent of ACCENTS) {
      const profile = accentProfile(accent, "hairline");
      expect(profile.face).toBe("transparent");
      expect(profile.border).toBe(tokens.color.border.base);
      expect(profile.borderStyle).toBe("solid");
      expect(profile.hover).toEqual({ border: tokens.color.border.hover });
      expect(profile.ink).toBe(tokens.color.accent[accent].ink);
    }
  });

  it("[foundations.color.profile-shape] frames the soft face of every framed accent in the same line, and a selected thing looks the same", () => {
    for (const accent of ACCENTS) {
      const profile = accentProfile(accent, "framed");
      const tones = tokens.color.accent[accent];
      expect(profile.face).toBe(tones.soft);
      expect(profile.border).toBe(tokens.color.border.base);
      expect(profile.borderStyle).toBe("solid");
      expect(profile.hover).toEqual({ tint: tokens.color.interaction.bgHover.onSurface });
      expect(profile.ink).toBe(tones.ink);
      const { selected } = accentProfile(accent, "ghost");
      expect({ face: selected!.face, ink: selected!.ink, border: selected!.border }).toEqual({ face: profile.face, ink: profile.ink, border: profile.border });
    }
  });

  it("[foundations.color.profile-shape] dashes the same line for every dashed accent, with the quiet ink", () => {
    for (const accent of ACCENTS) {
      const profile = accentProfile(accent, "dashed");
      expect(profile.face).toBe("transparent");
      expect(profile.border).toBe(tokens.color.border.base);
      expect(profile.borderStyle).toBe("dashed");
      expect(profile.hover).toEqual({ border: tokens.color.border.hover });
      expect(profile.ink).toBe(tokens.color.accent[accent].subtle);
    }
  });
});

describe("variant recipe", () => {
  it("[foundations.color.variant-recipe] is the one table accentProfile reads", () => {
    const color = tokens.color;
    for (const accent of ACCENTS) {
      for (const variant of VARIANTS) {
        const recipe = VARIANT_RECIPE[variant];
        const profile = accentProfile(accent, variant);
        const face = recipe.face === "none" ? "transparent" : color.accent[accent][recipe.face];
        expect(profile.face, `${accent} ${variant} face`).toBe(face);
        expect(profile.ink, `${accent} ${variant} ink`).toBe(color.accent[accent][recipe.ink]);
        expect(profile.borderStyle, `${accent} ${variant} line`).toBe(recipe.border === "dashed" ? "dashed" : "solid");
        expect(profile.border, `${accent} ${variant} border`).toBe(recipe.border === "none" ? "transparent" : color.border.base);
        expect(recipe.hover === "border" ? "border" in profile.hover : "tint" in profile.hover, `${accent} ${variant} hover`).toBe(true);
      }
    }
  });

  it("[foundations.color.variant-fill] leaves the face to fill exactly where the recipe has none, and gives an input the lines it can draw", () => {
    expect(FILLABLE_VARIANTS).toEqual(VARIANTS.filter((variant) => VARIANT_RECIPE[variant].face === "none"));
    expect(FILLABLE_VARIANTS).toEqual(["hairline", "dashed", "ghost", "muted"]);
    expect(INPUT_VARIANTS).toEqual(["hairline", "ghost"]);
  });

  it("[foundations.color.profile-shape] tints a solid face with the tint that reads against its own colour", () => {
    expect(accentProfile("primary", "solid").hover).toEqual({ tint: tokens.color.interaction.bgHover.onPrimarySolid });
    for (const accent of ACCENTS.filter((accent) => accent !== "primary")) {
      expect(accentProfile(accent, "solid").hover).toEqual({ tint: tokens.color.interaction.bgHover.onAccentSolid });
    }
  });

  it("[foundations.color.profile-shape] [foundations.color.profile-fields] gives a selected face to the selectable variants only: the accent's soft face inside the ground's line", () => {
    expect(SELECTABLE_VARIANTS).toEqual(["hairline", "ghost", "muted"]);
    expect(Object.keys(VARIANT_RECIPE)).toEqual([...VARIANTS]);
    for (const variant of VARIANTS) {
      expect("selected" in VARIANT_RECIPE[variant], variant).toBe((SELECTABLE_VARIANTS as readonly string[]).includes(variant));
      for (const accent of ACCENTS) {
        const { selected } = accentProfile(accent, variant);
        const tones = tokens.color.accent[accent];
        if ((SELECTABLE_VARIANTS as readonly string[]).includes(variant)) expect(selected, `${accent} ${variant}`).toEqual({ face: tones.soft, ink: tones.ink, border: tokens.color.border.base });
        else expect(selected, `${accent} ${variant}`).toBeUndefined();
      }
    }
  });
});

describe("outlined control profile", () => {
  it("[foundations.color.profile-shape] [foundations.color.profile-fields] is a raised face, the primary ink, the base border and the border it rises to on hover", () => {
    const { color } = tokens;
    expect({ ...outlinedControlProfile, status: undefined }).toEqual({
      face: color.bg.raised, ink: color.ink.primary, border: color.border.base, hoverBorder: color.border.hover, status: undefined,
    });
  });

  it("[foundations.color.profile-fields] draws a status in that status's ink", () => {
    expect(Object.keys(outlinedControlProfile.status)).toEqual([...STATUSES]);
    for (const status of STATUSES) expect(outlinedControlProfile.status[status]).toBe(tokens.color.accent[status].ink);
  });
});

describe("item profile", () => {
  it("[foundations.color.profile-shape] [foundations.color.interaction-states] [foundations.color.profile-fields] tints a neutral item from the interaction roles and keeps its ink primary", () => {
    const { interaction, ink } = tokens.color;
    expect(itemProfile).toEqual({ hoverTint: interaction.bgHover.onSurface, activeTint: interaction.active, selectedTint: interaction.selected, selectedInk: ink.primary });
  });
});

describe("mark profile", () => {
  it("[foundations.color.profile-shape] [foundations.color.profile-fields] draws a resting mark in the one grey line, the strong one when more contrast is asked for, and fills a checked one with the primary solid", () => {
    const { color } = tokens;
    expect(markProfile).toEqual({
      rest: { ring: color.border.base, contrastRing: color.border.strong, knob: color.control.knob, track: color.control.track },
      checked: { face: color.accent.primary.solid, ring: "transparent", mark: color.accent.primary.wash, knob: color.accent.primary.wash },
      invalid: { ring: color.accent.error.ink },
    });
  });

  it("[foundations.color.profile-shape] [foundations.color.profile-fields] [foundations.color.forced-colors] asks the forced-colours mark for system colours and nothing else", () => {
    const names = new Set<string>(Object.values(SYSTEM_COLORS));
    const leaves: string[] = [];
    walkValues(markForcedProfile, [], (_path, value) => leaves.push(value));
    expect(leaves.length).toBeGreaterThan(0);
    for (const leaf of leaves) expect(names.has(leaf), leaf).toBe(true);
  });
});

describe("the accent × variant class map", () => {
  it("[foundations.color.profile-shape] [foundations.color.accent-class-map] holds one class for every accent × variant and nothing else, each distinct", () => {
    expect(Object.keys(accentVariantClass)).toEqual([...ACCENTS]);
    const classes: string[] = [];
    for (const accent of ACCENTS) {
      expect(Object.keys(accentVariantClass[accent]), accent).toEqual([...VARIANTS]);
      for (const variant of VARIANTS) classes.push(accentVariantClass[accent][variant]);
    }
    expect(classes.every((name) => name !== "")).toBe(true);
    expect(new Set(classes).size).toBe(ACCENTS.length * VARIANTS.length);
  });

  it("[foundations.color.profile-shape] [foundations.color.accent-class-map] is what paintClass picks, solid when the variant is left out and nothing when no accent is named", () => {
    for (const accent of ACCENTS) {
      for (const variant of VARIANTS) expect(paintClass({ accent, variant }).split(" "), `${accent} ${variant}`).toContain(accentVariantClass[accent][variant]);
      expect(paintClass({ accent }).split(" "), accent).toContain(accentVariantClass[accent].solid);
    }
    expect(paintClass({})).toBe("");
  });
});

const readable = (accent: (typeof ACCENTS)[number], variant: Variant, mode: ColorMode) => {
  const values = new Map<string, string>();
  walkValues(COLOR_VALUES_BY_MODE[mode], ["color"], (path, value) => values.set(pathToCssVar(path), value));
  const resolve = (reference: string) => (reference === "transparent" ? reference : values.get(/^var\((--[\w-]+)\)$/.exec(reference)![1]!)!);
  const profile = accentProfile(accent, variant);
  const grounds = profile.face === "transparent" ? Object.entries(COLOR_VALUES_BY_MODE[mode].bg) : [["its face", resolve(profile.face)] as const];
  const ink = resolve(profile.ink);
  return grounds.flatMap(([name, ground]) => [
    { at: `${mode} ${accent} ${variant} on ${name}`, ratio: contrast(ink, ground) },
    ...("tint" in profile.hover ? [{ at: `${mode} ${accent} ${variant} on ${name}, hovered`, ratio: contrast(ink, over(resolve(profile.hover.tint), ground)) }] : []),
  ]);
};

const excepted = (accent: (typeof ACCENTS)[number], mode: ColorMode) => {
  const tones = (STATUS_EXCEPTIONS as Record<string, Record<string, object>>)[accent]?.[mode] ?? {};
  return "solid" in tones || "wash" in tones;
};

const NEAR_MISS = "dark error muted on raised, hovered";
const SUNKEN_MISS = "light success ghost on sunken, hovered";

const holds = (variant: Variant) => {
  for (const mode of COLOR_MODES) {
    for (const accent of ACCENTS) {
      if (variant === "solid" && excepted(accent, mode)) continue;
      for (const { at, ratio } of readable(accent, variant, mode)) if (at !== NEAR_MISS && at !== SUNKEN_MISS) expect(ratio, at).toBeGreaterThanOrEqual(4.5);
    }
  }
};

describe("the variants read in both themes, at rest and hovered", () => {
  it("[foundations.color.variant-solid] puts the wash on the solid face at 4.5:1 for every accent but the documented exception", () => holds("solid"));
  it("[foundations.color.variant-soft] puts the ink on the soft face at 4.5:1 for every accent", () => holds("soft"));
  it("[foundations.color.variant-framed] puts the ink on the soft face at 4.5:1 for every accent, as soft does", () => holds("framed"));
  it("[foundations.color.variant-hairline] puts the ink on every surface at 4.5:1 for every accent", () => holds("hairline"));
  it("[foundations.color.variant-dashed] puts the subtle ink on every surface at 4.5:1 for every accent", () => holds("dashed"));
  it("[foundations.color.variant-ghost] puts the ink on every surface at 4.5:1 for every accent, and with the hover tint over it", () => holds("ghost"));
  it("[foundations.color.variant-muted] puts the subtle ink on every surface at 4.5:1 for every accent, and with the hover tint over it", () => holds("muted"));

  it("[foundations.color.variant-solid] [foundations.color.variant-soft] [foundations.color.variant-framed] [foundations.color.variant-hairline] [foundations.color.variant-dashed] [foundations.color.variant-ghost] [foundations.color.variant-muted] leaves no accent × variant unexamined", () => {
    expect([...VARIANTS]).toEqual(["solid", "soft", "framed", "hairline", "dashed", "ghost", "muted"]);
    for (const mode of COLOR_MODES) for (const accent of ACCENTS) for (const variant of VARIANTS) expect(readable(accent, variant, mode).length, `${mode} ${accent} ${variant}`).toBeGreaterThan(0);
  });

  it("[foundations.color.warning-solid-white-label] keeps the white label on the amber warning solid below 4.5:1 in light, a little better hovered, and nowhere else", () => {
    expect(COLOR_MODES.flatMap((mode) => ACCENTS.filter((accent) => excepted(accent, mode)).map((accent) => `${mode} ${accent}`))).toEqual(["light warning"]);
    expect(Object.keys(STATUS_EXCEPTIONS.warning)).toEqual(["light"]);
    const [rest, hovered] = readable("warning", "solid", "light");
    expect(rest!.ratio).toBeLessThan(4.5);
    expect(hovered!.ratio).toBeGreaterThan(rest!.ratio);
    expect(hovered!.ratio).toBeLessThan(4.5);
    expect(COLOR_VALUES_BY_MODE.light.accent.warning.wash).toBe(COLOR_VALUES_BY_MODE.light.bg.raised);
    const below = COLOR_MODES.flatMap((mode) => ACCENTS.flatMap((accent) => VARIANTS.flatMap((variant) => readable(accent, variant, mode).filter(({ ratio }) => ratio < 4.5).map(({ at }) => at))));
    expect(below).toEqual([SUNKEN_MISS, "light warning solid on its face", "light warning solid on its face, hovered", NEAR_MISS]);
  });

  it("[foundations.color.light-success-ghost-hover] reads at 4.5:1 at rest and falls short only with the hover tint over the sunken surface", () => {
    const sunken = readable("success", "ghost", "light").filter(({ at }) => at.includes("on sunken"));
    expect(sunken.map(({ at }) => at)).toEqual(["light success ghost on sunken", SUNKEN_MISS]);
    expect(sunken[0]!.ratio).toBeGreaterThanOrEqual(4.5);
    expect(sunken[1]!.ratio).toBeLessThan(4.5);
    expect(sunken[1]!.ratio).toBeGreaterThan(4.3);
  });

  it("[foundations.color.dark-error-muted-hover] reads at 4.5:1 at rest and falls only a hair short with the hover tint over the raised surface", () => {
    const rows = readable("error", "muted", "dark");
    const raised = rows.filter(({ at }) => at.includes("on raised"));
    expect(raised.map(({ at }) => at)).toEqual(["dark error muted on raised", NEAR_MISS]);
    expect(raised[0]!.ratio).toBeGreaterThanOrEqual(4.5);
    expect(raised[1]!.ratio).toBeLessThan(4.5);
    expect(raised[1]!.ratio).toBeGreaterThan(4.4);
    for (const { at, ratio } of rows.filter(({ at }) => !at.includes("on raised"))) expect(ratio, at).toBeGreaterThanOrEqual(4.5);
  });
});
