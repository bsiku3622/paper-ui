import { expect, test, type Locator, type Page } from "@playwright/test";

import { tokens } from "../../packages/paper-ui/src/tokens";
import { SHAPE_SOURCE } from "../../packages/paper-ui/src/tokens/shape";
import { strokeRing } from "../../packages/paper-ui/src/tokens/shape-recipes";
import { px } from "../support/geometry";
import { openHarness } from "../support/harness";
import { paintedAt } from "../support/pixels";
import { tab } from "../support/keyboard";
import { swatch, system, systems } from "../support/system-colors";
import { expectStyle } from "../support/style";

type Fixtures = { contextOptions: { forcedColors?: string | null } };
const isForced = ({ contextOptions }: Fixtures) => contextOptions.forcedColors === "active";

type Painted = { backgroundColor: string; borderTopColor: string; borderBottomColor: string; borderRightColor: string; boxShadow: string; color: string };
const painted = (target: Locator, pseudo?: "::after"): Promise<Painted> =>
  target.evaluate((element, pseudo) => {
    const style = getComputedStyle(element, pseudo);
    return {
      backgroundColor: style.backgroundColor,
      borderTopColor: style.borderTopColor,
      borderBottomColor: style.borderBottomColor,
      borderRightColor: style.borderRightColor,
      boxShadow: style.boxShadow,
      color: style.color,
    };
  }, pseudo);

test.describe("under forced colours", () => {
  test.skip(({ contextOptions }) => !isForced({ contextOptions }), "forced colours are emulated only by chromium-forced-colors");

  test("the page is under forced colours", async ({ page }) => {
    await openHarness(page, "marks");
    expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true);
  });
});

test.describe("the selection marks", () => {
  test.skip(({ contextOptions }) => !isForced({ contextOptions }), "forced colours are emulated only by chromium-forced-colors");

  test.beforeEach(async ({ page }) => {
    await openHarness(page, "marks");
  });

  test("[atoms.mark.forced-colors] [foundations.color.forced-colors] an off and an on Switch differ in their track: ButtonFace in a ButtonText ring, and Highlight with a HighlightText thumb", async ({ page }) => {
    const { ButtonFace: buttonFace, ButtonText: buttonText, Highlight: highlight, HighlightText: highlightText } = await systems(page, "ButtonFace", "ButtonText", "Highlight", "HighlightText");
    const off = await painted(page.getByTestId("switch-md"));
    const on = await painted(page.getByTestId("switch-on"));
    expect(off.backgroundColor).not.toBe(on.backgroundColor);
    expect(off.backgroundColor).toBe(buttonFace);
    expect(off.boxShadow).toContain(buttonText);
    expect(on.backgroundColor).toBe(highlight);
    expect((await painted(page.getByTestId("switch-md"), "::after")).backgroundColor).toBe(buttonText);
    expect((await painted(page.getByTestId("switch-md"), "::after")).boxShadow).toBe("none");
    expect((await painted(page.getByTestId("switch-on"), "::after")).backgroundColor).toBe(highlightText);
  });

  test("[atoms.mark.forced-colors] a Checkbox is Canvas in a ButtonText ring, and Highlight with a HighlightText check or dash once checked or mixed", async ({ page }) => {
    const { Canvas: canvas, ButtonText: buttonText, Highlight: highlight, HighlightText: highlightText } = await systems(page, "Canvas", "ButtonText", "Highlight", "HighlightText");
    const off = await painted(page.getByTestId("checkbox-md"));
    expect([off.backgroundColor, off.borderTopColor]).toEqual([canvas, buttonText]);
    const on = await painted(page.getByTestId("checkbox-on"));
    expect([on.backgroundColor, on.borderTopColor]).toEqual([highlight, highlight]);
    expect((await painted(page.getByTestId("checkbox-on"), "::after")).borderBottomColor).toBe(highlightText);
    const mixed = await painted(page.getByTestId("checkbox-mixed"));
    expect([mixed.backgroundColor, mixed.borderTopColor]).toEqual([highlight, highlight]);
    const dash = await painted(page.getByTestId("checkbox-mixed"), "::after");
    expect(dash.backgroundColor).toBe(highlightText);
    expect(dash.backgroundColor).not.toBe(mixed.backgroundColor);
  });

  test("[atoms.mark.forced-colors] a Radio is Canvas in a ButtonText ring, and a Highlight face with a HighlightText dot once checked", async ({ page }) => {
    const { Canvas: canvas, ButtonText: buttonText, Highlight: highlight, HighlightText: highlightText } = await systems(page, "Canvas", "ButtonText", "Highlight", "HighlightText");
    const off = await painted(page.getByTestId("radio-md"));
    expect([off.backgroundColor, off.borderTopColor]).toEqual([canvas, buttonText]);
    const on = await painted(page.getByTestId("radio-on"));
    expect([on.backgroundColor, on.borderTopColor]).toEqual([highlight, highlight]);
    const dot = await painted(page.getByTestId("radio-on"), "::after");
    expect(dot.backgroundColor).toBe(highlightText);
  });

  test("[atoms.mark.press] [atoms.mark.forced-colors] a pressed mark's halo is Highlight, the colour the OS gives what is under the pointer", async ({ page }) => {
    for (const id of ["checkbox-md", "switch-md"]) {
      const mark = page.getByTestId(id);
      const box = (await mark.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await expectStyle(mark, { outlineStyle: "solid", outlineColor: "Highlight" });
      await page.mouse.up();
    }
  });

  test("[atoms.mark.forced-colors] [foundations.color.forced-colors] a disabled mark is GrayText, checked or not", async ({ page }) => {
    const gray = await system(page, "GrayText");
    for (const id of ["checkbox-disabled", "checkbox-on-disabled", "radio-disabled", "radio-on-disabled", "radio-error-disabled"]) expect((await painted(page.getByTestId(id))).borderTopColor, id).toBe(gray);
    expect((await painted(page.getByTestId("checkbox-on-disabled"))).backgroundColor).toBe(gray);
    expect((await painted(page.getByTestId("radio-on-disabled"))).backgroundColor).toBe(gray);
    expect((await painted(page.getByTestId("switch-disabled"))).boxShadow).toContain(gray);
    expect((await painted(page.getByTestId("switch-error-disabled"))).boxShadow).toContain(gray);
    expect((await painted(page.getByTestId("switch-on-disabled"))).backgroundColor).toBe(gray);
  });

  test("[atoms.marker.forced-colors] a Marker is the OS's Mark pair, with no image over it", async ({ page }) => {
    const { Mark: mark, MarkText: markText } = await systems(page, "Mark", "MarkText");
    const painted_ = await painted(page.getByTestId("marker"));
    expect(painted_.backgroundColor).toBe(mark);
    expect(painted_.color).toBe(markText);
    await expect(page.getByTestId("marker")).toHaveCSS("background-image", "none");
  });

  test("[atoms.mark.forced-colors] an error mark keeps the system ring, since the colour is not the author's to choose", async ({ page }) => {
    const buttonText = await system(page, "ButtonText");
    expect((await painted(page.getByTestId("checkbox-error"))).borderTopColor).toBe(buttonText);
    expect((await painted(page.getByTestId("radio-error"))).borderTopColor).toBe(buttonText);
    expect((await painted(page.getByTestId("switch-error"))).boxShadow).toContain(buttonText);
  });

  test("[atoms.progress.forced-colors] a Progress is a Highlight fill in a ButtonFace groove, and an open-ended one is Highlight all through", async ({ page }) => {
    const [highlight, buttonFace] = [await swatch(page, "Highlight"), await swatch(page, "ButtonFace")];
    expect(await paintedAt(page, page.getByTestId("progress"), [0.2, 0.9])).toEqual([highlight, buttonFace]);
    await page.getByTestId("progress-pending").evaluate((element) => { element.style.animation = "none"; });
    expect(await paintedAt(page, page.getByTestId("progress-pending"), [0.1, 0.5, 0.9])).toEqual([highlight, highlight, highlight]);
  });

  test("[atoms.mark.forced-colors] a Spinner's tail is CanvasText, and a Divider is a visible solid border, one stroke wide", async ({ page }) => {
    const { CanvasText: canvasText, Canvas: canvas } = await systems(page, "CanvasText", "Canvas");
    const spinner = await page.getByTestId("spinner").evaluate((element) => getComputedStyle(element).backgroundImage);
    expect(spinner).toContain("conic-gradient");
    expect(spinner).toContain(canvasText);
    const rule = await page.getByTestId("divider").evaluate((element) => {
      const style = getComputedStyle(element);
      return { width: style.borderTopWidth, style: style.borderTopStyle, color: style.borderTopColor };
    });
    expect(rule).toMatchObject({ width: px(SHAPE_SOURCE.stroke.border), style: "solid" });
    expect(rule.color).not.toBe(canvas);
    expect(rule.color).not.toBe("rgba(0, 0, 0, 0)");
  });
});

test.describe("the Button family", () => {
  test.skip(({ contextOptions }) => !isForced({ contextOptions }), "forced colours are emulated only by chromium-forced-colors");

  test.beforeEach(async ({ page }) => {
    await openHarness(page, "states");
  });

  test("[atoms.button.forced-colors] [atoms.states.atom-table] [foundations.color.forced-colors] a selected Button is Highlight, a hovered one has a Highlight border, a disabled one is GrayText and a ring is Highlight", async ({ page }) => {
    const { Highlight: highlight, HighlightText: highlightText, GrayText: grayText } = await systems(page, "Highlight", "HighlightText", "GrayText");
    const selected = await painted(page.getByTestId("selected-ghost"));
    expect([selected.backgroundColor, selected.color]).toEqual([highlight, highlightText]);
    await page.getByTestId("hairline").hover();
    await expectStyle(page.getByTestId("hairline"), { borderTopColor: "Highlight" });
    await page.mouse.move(0, 0);
    expect((await painted(page.getByTestId("disabled"))).color).toBe(grayText);
    expect((await painted(page.getByTestId("disabled-icon-button"))).color).toBe(grayText);

    const solid = page.getByTestId("solid");
    await page.getByTestId("before").focus();
    await tab(page);
    await expect(solid).toBeFocused();
    await expect(solid).toHaveAttribute("data-focus-visible", "true");
    await expectStyle(solid, { outlineColor: "Highlight", outlineStyle: "solid" });
  });
});

test.describe("the input frames", () => {
  test.skip(({ contextOptions }) => !isForced({ contextOptions }), "forced colours are emulated only by chromium-forced-colors");

  for (const id of ["field", "textarea", "select"]) {
    test(`[atoms.field.forced-colors] the ${id} frame's border is CanvasText at rest and Highlight under a pointer`, async ({ page }) => {
      await openHarness(page, "states");
      const frame = page.getByTestId(id);
      await expectStyle(frame, { borderTopColor: "CanvasText" });
      await frame.hover();
      await expectStyle(frame, { borderTopColor: "Highlight" });
    });
  }

  test("[atoms.select.forced-colors] [primitives.floating.forced-colors] a Select's open list keeps a solid CanvasText border, one stroke wide, since its face and shadow drop", async ({ page }) => {
    await openHarness(page, "forced");
    await page.getByTestId("forced-select").getByRole("combobox").click();
    const canvasText = await system(page, "CanvasText");
    const line = await page.getByRole("listbox").evaluate((element) => {
      const style = getComputedStyle(element);
      return { width: style.borderTopWidth, style: style.borderTopStyle, color: style.borderTopColor };
    });
    expect(line).toEqual({ width: px(SHAPE_SOURCE.stroke.border), style: "solid", color: canvasText });
  });

  test("[atoms.select.listbox] [atoms.states.atom-table] a Select's list draws the option it points at in Highlight, as the OS draws a hover", async ({ page }) => {
    await openHarness(page, "states");
    await page.getByTestId("select").getByRole("combobox").click();
    const options = page.getByRole("listbox").getByRole("option");
    await expectStyle(options.first(), { backgroundColor: "Highlight", color: "HighlightText" });
    await expectStyle(options.last(), { color: "CanvasText" });
  });
});

test.describe("the Slider and the SegmentControl", () => {
  test.skip(({ contextOptions }) => !isForced({ contextOptions }), "forced colours are emulated only by chromium-forced-colors");

  test.beforeEach(async ({ page }) => {
    await openHarness(page, "forced");
  });

  test("[atoms.slider.forced-colors] a Slider's fill is Highlight in a ButtonFace groove, from the origin to the thumb when it has one, and from the right under dir=rtl", async ({ page }) => {
    const [highlight, buttonFace] = [await swatch(page, "Highlight"), await swatch(page, "ButtonFace")];
    // A gradient is rounded a channel differently from a flat swatch, so colours are compared within two steps.
    const sampled = async (id: string, shares: number[]) => {
      const colours = await paintedAt(page, page.getByTestId(id), shares);
      const channels = (colour: string) => colour.match(/[\d.]+/g)!.map(Number);
      return colours.map((colour) => [highlight, buttonFace].findIndex((target) => channels(target).every((channel, index) => Math.abs(channel - channels(colour)[index]!) <= 2)));
    };
    const [fill, groove] = [0, 1];
    expect(await sampled("forced-slider", [0.1, 0.9])).toEqual([fill, groove]);
    expect(await sampled("forced-slider-origin", [0.2, 0.65, 0.95])).toEqual([groove, fill, groove]);
    expect(await sampled("forced-slider-rtl", [0.1, 0.9])).toEqual([groove, fill]);
  });

  test("[atoms.segment.forced-colors] a track SegmentControl is ButtonFace in a ButtonText ring with a Highlight chip and HighlightText on the chosen item", async ({ page }) => {
    const { ButtonFace: buttonFace, ButtonText: buttonText, Highlight: highlight, HighlightText: highlightText } = await systems(page, "ButtonFace", "ButtonText", "Highlight", "HighlightText");
    const track = page.getByTestId("forced-segment-track");
    const root = await painted(track);
    expect(root.backgroundColor).toBe(buttonFace);
    expect(root.boxShadow).toContain(buttonText);
    expect((await painted(track.locator(":scope > span[aria-hidden]"))).backgroundColor).toBe(highlight);
    expect((await painted(track.getByRole("radio", { name: "Two" }))).color).toBe(highlightText);
    expect((await painted(track.getByRole("radio", { name: "One" }))).color).toBe(buttonText);
  });

  test("[atoms.segment.forced-colors] an outline SegmentControl is ButtonFace in a ButtonText line with a Highlight chosen item, and an underline one has a ButtonText line under a Highlight bar", async ({ page }) => {
    const { ButtonFace: buttonFace, ButtonText: buttonText, Highlight: highlight, HighlightText: highlightText } = await systems(page, "ButtonFace", "ButtonText", "Highlight", "HighlightText");
    const outline = page.getByTestId("forced-segment-outline");
    const frame = await painted(outline);
    expect([frame.backgroundColor, frame.borderTopColor]).toEqual([buttonFace, buttonText]);
    const chosen = await painted(outline.getByRole("radio", { name: "Two" }));
    expect([chosen.backgroundColor, chosen.color]).toEqual([highlight, highlightText]);
    expect((await painted(outline.getByRole("radio", { name: "One" }))).color).toBe(buttonText);
    const underline = page.getByTestId("forced-segment-underline");
    expect((await painted(underline)).borderBottomColor).toBe(buttonText);
    expect((await painted(underline.locator(":scope > span[aria-hidden]"))).backgroundColor).toBe(highlight);
  });
});

test.describe("the chosen day and the disabled edges", () => {
  test.skip(({ contextOptions }) => !isForced({ contextOptions }), "forced colours are emulated only by chromium-forced-colors");

  test.beforeEach(async ({ page }) => {
    await openHarness(page, "forced");
  });

  test("[foundations.color.forced-colors] the chosen day of a Calendar and the ends of a RangeCalendar are a Highlight face with HighlightText, and the other days are not", async ({ page }) => {
    const { Highlight: highlight, HighlightText: highlightText } = await systems(page, "Highlight", "HighlightText");
    const chosen = page.getByTestId("forced-calendar").locator("[data-selected]");
    await expect(chosen).toHaveCount(1);
    const day = await painted(chosen);
    expect([day.backgroundColor, day.color]).toEqual([highlight, highlightText]);
    const other = await painted(page.getByTestId("forced-calendar").getByRole("button", { name: /November 19/ }).first());
    expect(other.backgroundColor).not.toBe(highlight);
    const ends = page.getByTestId("forced-range").locator("[data-selected]");
    await expect(ends).toHaveCount(2);
    for (const end of await ends.all()) expect((await painted(end)).backgroundColor).toBe(highlight);
  });

  test("[foundations.color.forced-colors] a day that is only today is not a Highlight face, and a focused chosen day keeps its ring outside the face", async ({ page }) => {
    const { Highlight: highlight } = await systems(page, "Highlight");
    const today = page.getByTestId("forced-calendar-today");
    const days = await today.locator("[role=button]").all();
    expect(days.length).toBeGreaterThan(27);
    for (const day of days) expect((await painted(day)).backgroundColor).not.toBe(highlight);
    const chosen = page.getByTestId("forced-calendar").locator("[data-selected]");
    await chosen.focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(chosen).toHaveAttribute("data-focus-visible", "true");
    const ring = await chosen.evaluate((element) => {
      const style = getComputedStyle(element);
      return { color: style.outlineColor, style: style.outlineStyle, offset: parseFloat(style.outlineOffset) };
    });
    expect([ring.color, ring.style]).toEqual([highlight, "solid"]);
    expect(ring.offset).toBeGreaterThan(0);
  });

  test("[foundations.color.forced-colors] an unavailable chosen day is a GrayText face with Canvas text, not Highlight", async ({ page }) => {
    const { GrayText: gray, Canvas: canvas } = await systems(page, "GrayText", "Canvas");
    const day = await painted(page.getByTestId("forced-calendar-disabled").locator("[data-selected]"));
    expect([day.backgroundColor, day.color]).toEqual([gray, canvas]);
  });

  test("[atoms.slider.forced-colors] a disabled Slider's fill is GrayText in a ButtonFace groove, and its knob rim is GrayText", async ({ page }) => {
    const [gray, buttonFace] = [await swatch(page, "GrayText"), await swatch(page, "ButtonFace")];
    const channels = (colour: string) => colour.match(/[\d.]+/g)!.map(Number);
    const near = (a: string, b: string) => channels(a).every((channel, index) => Math.abs(channel - channels(b)[index]!) <= 2);
    const [fill, groove] = await paintedAt(page, page.getByTestId("forced-slider-disabled"), [0.1, 0.9]);
    expect([near(fill!, gray), near(groove!, buttonFace)]).toEqual([true, true]);
    const [from, between, past] = await paintedAt(page, page.getByTestId("forced-slider-origin-disabled"), [0.2, 0.65, 0.95]);
    expect([near(from!, buttonFace), near(between!, gray), near(past!, buttonFace)]).toEqual([true, true, true]);
  });

  test("[atoms.segment.forced-colors] a disabled SegmentControl's chosen segment is a GrayText face with Canvas text, not Highlight", async ({ page }) => {
    const { GrayText: gray, Canvas: canvas, Highlight: highlight } = await systems(page, "GrayText", "Canvas", "Highlight");
    const outline = await painted(page.getByTestId("forced-segment-outline-disabled").getByRole("radio", { name: "Two" }));
    expect([outline.backgroundColor, outline.color]).toEqual([gray, canvas]);
    const track = page.getByTestId("forced-segment-track-disabled");
    expect((await painted(track.locator(":scope > span[aria-hidden]"))).backgroundColor).toBe(gray);
    expect((await painted(track.getByRole("radio", { name: "Two" }))).color).toBe(canvas);
    expect((await painted(track.locator(":scope > span[aria-hidden]"))).backgroundColor).not.toBe(highlight);
  });
});

test.describe("the room a control keeps for its line", () => {
  test.skip(({ contextOptions }) => !isForced({ contextOptions }), "forced colours are emulated only by chromium-forced-colors");

  test("[foundations.shape.control-line-room] forced colours give a control with no line its room back, so the OS can draw its edge", async ({ page }) => {
    await openHarness(page, "ground");
    for (const id of ["field-ghost", "button-solid"]) {
      await expectStyle(page.getByTestId(id), { borderTopWidth: px(SHAPE_SOURCE.stroke.border), borderTopStyle: "solid" });
    }
  });
});

test.describe("the display Atoms", () => {
  test.skip(({ contextOptions }) => !isForced({ contextOptions }), "forced colours are emulated only by chromium-forced-colors");

  test("[atoms.label.forced-colors] a Label's text is the OS's CanvasText", async ({ page }) => {
    await openHarness(page, "marks");
    await expectStyle(page.getByTestId("label"), { color: "CanvasText" });
  });

  test("[atoms.link.forced-colors] a Link is the OS's LinkText", async ({ page }) => {
    await openHarness(page, "states");
    await expectStyle(page.getByTestId("link"), { color: "LinkText" });
  });

  for (const id of ["badge", "badge-ghost"]) {
    test(`[atoms.badge.forced-colors] ${id} stays a visible solid border, one stroke wide`, async ({ page }) => {
      await openHarness(page, "marks");
      const canvas = await system(page, "Canvas");
      const line = await page.getByTestId(id).evaluate((element) => {
        const style = getComputedStyle(element);
        return { width: style.borderTopWidth, style: style.borderTopStyle, color: style.borderTopColor };
      });
      expect(line).toMatchObject({ width: px(SHAPE_SOURCE.stroke.border), style: "solid" });
      expect(line.color).not.toBe(canvas);
      expect(line.color).not.toBe("rgba(0, 0, 0, 0)");
    });
  }

  test("[atoms.badge.forced-colors] a Badge's dot stays drawn, in CanvasText", async ({ page }) => {
    await openHarness(page, "accents");
    const { Canvas, CanvasText } = await systems(page, "Canvas", "CanvasText");
    const dot = await painted(page.getByTestId("badge-dot").locator("span"));
    expect(dot.backgroundColor).toBe(CanvasText);
    expect(dot.backgroundColor).not.toBe(Canvas);
  });
});

test.describe("the app's compositions", () => {
  test.skip(({ contextOptions }) => !isForced({ contextOptions }), "forced colours are emulated only by chromium-forced-colors");

  const face = (target: Locator) => target.evaluate((element) => getComputedStyle(element).backgroundColor);

  test("a Dot stays drawn, in CanvasText", async ({ page }) => {
    await page.goto("/playground");
    const { Canvas, CanvasText } = await systems(page, "Canvas", "CanvasText");
    const dot = page.getByTestId("dot-info");
    await expect(dot).toBeVisible();
    expect(await face(dot)).toBe(CanvasText);
    expect(await face(dot)).not.toBe(Canvas);
  });

  test("an ink Dot stays drawn as a status Dot does", async ({ page }) => {
    await page.goto("/");
    const { CanvasText } = await systems(page, "CanvasText");
    const dot = page.getByTestId("home-live-dot");
    await expect(dot).toBeVisible();
    expect(await face(dot)).toBe(CanvasText);
  });

});

test.describe("under increased contrast", () => {
  test.skip(({ browserName, contextOptions }) => browserName !== "chromium" || isForced({ contextOptions }), "chromium emulates the preference, and the forced-colours project has no use for it");

  const luminance = (rgb: string) => {
    const [r, g, b] = (rgb.match(/[\d.]+/g) ?? []).slice(0, 3).map((channel) => Number(channel) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number];
    return r * 0.2126 + g * 0.7152 + b * 0.0722;
  };
  const ratio = (a: string, b: string) => {
    const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
    return (high + 0.05) / (low + 0.05);
  };
  const colourOf = (page: Page, reference: string) =>
    page.evaluate((reference) => {
      const probe = document.createElement("span");
      probe.style.color = reference;
      document.body.append(probe);
      const resolved = getComputedStyle(probe).color;
      probe.remove();
      return resolved;
    }, reference);

  test("[atoms.segment.contrast-more] the chosen segment of an outline SegmentControl gains an ink ring, and an unchosen one gains none", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "none", contrast: "more" });
    await openHarness(page, "forced");
    const outline = page.getByTestId("forced-segment-outline");
    await expectStyle(outline.getByRole("radio", { name: "Two" }), { boxShadow: strokeRing(tokens.color.ink.primary) });
    expect((await painted(outline.getByRole("radio", { name: "One" }))).boxShadow).toBe("none");
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`[foundations.color.contrast-more] [atoms.mark.contrast-more] in ${scheme}, the border role stands 3:1 off the raised face, and a selected item gains an ink ring`, async ({ page }) => {
      await page.emulateMedia({ forcedColors: "none", contrast: "more", colorScheme: scheme });
      await openHarness(page, "marks");
      const [border, raised] = await Promise.all([colourOf(page, tokens.color.border.base), colourOf(page, tokens.color.bg.raised)]);
      expect(ratio(border, raised)).toBeGreaterThanOrEqual(3);
      const ring = page.getByTestId("button-selected");
      await expectStyle(ring, { boxShadow: strokeRing(tokens.color.ink.primary) });
    });
  }
});
