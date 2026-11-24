import { expect, test, type Page } from "@playwright/test";

import { ACCENTS, CONTROL_SIZES, SHAPE_RECIPES, strokeRing, tokens, type Accent } from "../../packages/paper-ui/src/tokens";
import { MOTION } from "../../packages/paper-ui/src/tokens/motion-recipes";
import { openHarness } from "../support/harness";
import { paintedAt } from "../support/pixels";
import { expectStyle } from "../support/style";

test.beforeEach(async ({ page }) => {
  await openHarness(page, "progress");
});

const colour = (page: Page, value: string) =>
  page.evaluate((value) => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = value;
    document.body.append(probe);
    const resolved = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return resolved;
  }, value);

test("[atoms.progress.native] is a native progress bar named by its aria-label, whose value, bound and position are the browser's", async ({ page }) => {
  const bar = page.getByRole("progressbar", { name: "size md" });
  expect(await bar.evaluate((element: HTMLProgressElement) => ({ tag: element.tagName, value: element.value, max: element.max, position: element.position }))).toEqual({ tag: "PROGRESS", value: 40, max: 100, position: 0.4 });
  expect(await page.getByTestId("progress-native").evaluate((element: HTMLProgressElement) => ({ value: element.value, max: element.max }))).toEqual({ value: 0.25, max: 1 });
  for (const id of ["progress-empty", "progress-full"]) await expect(page.getByTestId(id)).toBeVisible();
});

test("[atoms.progress.axes] is as tall as the track of a Slider of its size, md unless told otherwise, a line is one thin step whatever the size, and every bar is as wide as its room", async ({ page }) => {
  const tall = (id: string) => page.getByTestId(id).evaluate((element) => getComputedStyle(element).height);
  for (const size of CONTROL_SIZES) {
    await expectStyle(page.getByTestId(`progress-${size}`), { height: SHAPE_RECIPES.progress.track[size] });
    expect(await tall(`progress-${size}`), size).toBe(await tall(`slider-${size}`));
  }
  await expectStyle(page.getByTestId("progress-primary"), { height: SHAPE_RECIPES.progress.track.md });
  await expectStyle(page.getByTestId("progress-line"), { height: SHAPE_RECIPES.progress.line });
  const widths = await Promise.all([...CONTROL_SIZES.map((size) => `progress-${size}`), "progress-line"].map((id) => page.getByTestId(id).evaluate((element) => element.getBoundingClientRect().width)));
  expect(new Set(widths).size).toBe(1);
  expect(widths[0]).toBeGreaterThan(200);
});

test("[atoms.progress.fill] [atoms.progress.axes] draws the groove in control.track and the fill in the accent's solid, for every accent", async ({ page }) => {
  const groove = await colour(page, tokens.color.control.track);
  for (const accent of ACCENTS satisfies readonly Accent[]) {
    const [fill, rest] = await paintedAt(page, page.getByTestId(`progress-${accent}`), [0.35, 0.9]);
    expect(fill, `${accent} fill`).toBe(await colour(page, tokens.color.accent[accent].solid));
    expect(rest, `${accent} groove`).toBe(groove);
  }
});

test("[atoms.progress.fill] fills as much of the groove as the value says, and moves when the value does", async ({ page }) => {
  const edge = async (id: string) => {
    const [first, second, third, fourth] = await paintedAt(page, page.getByTestId(id), [0.35, 0.45, 0.75, 0.85]);
    return [first, second, third, fourth];
  };
  const solid = await colour(page, tokens.color.accent.primary.solid);
  const groove = await colour(page, tokens.color.control.track);
  expect(await edge("progress-md")).toEqual([solid, groove, groove, groove]);
  expect(await edge("progress-full")).toEqual([solid, solid, solid, solid]);
  expect(await edge("progress-empty")).toEqual([groove, groove, groove, groove]);
  expect(await edge("job-bar")).toEqual([solid, groove, groove, groove]);
  await page.getByTestId("job-advance").click();
  await expect.poll(() => edge("job-bar")).toEqual([solid, solid, solid, groove]);
});

test("[atoms.progress.indeterminate] a bar without a value pulses and is solid all through, and one with a value does neither", async ({ page }) => {
  const pending = page.getByTestId("progress-pending");
  expect(await pending.evaluate((element: HTMLProgressElement) => element.position)).toBe(-1);
  expect(await pending.evaluate((element) => getComputedStyle(element).animationName)).not.toBe("none");
  expect(await page.getByTestId("progress-md").evaluate((element) => getComputedStyle(element).animationName)).toBe("none");
  const solid = await colour(page, tokens.color.accent.primary.solid);
  const opaque = await pending.evaluate((element) => {
    element.style.animation = "none";
    return true;
  });
  expect(opaque).toBe(true);
  expect(await paintedAt(page, pending, [0.1, 0.5, 0.9])).toEqual([solid, solid, solid]);
});

test("[atoms.progress.fill] reproduces the job bar of the printer console: the name and percent over one thin bar named Print progress", async ({ page }) => {
  const job = page.getByTestId("job");
  await expect(job.getByText("benchy.gcode")).toBeVisible();
  await expect(page.getByTestId("job-percent")).toHaveText("40%");
  await expect(job.getByRole("progressbar", { name: "Print progress" })).toBeVisible();
  await expectStyle(page.getByTestId("job-bar"), { height: SHAPE_RECIPES.progress.line, borderTopLeftRadius: tokens.shape.radius.full });
});

test("[atoms.progress.motion] moves the fill with the state role: a changed value starts a transition as long as the state duration", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "the animation events come from the Chrome DevTools protocol");
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Animation.enable");
  const started: { type: string; duration: number }[] = [];
  cdp.on("Animation.animationStarted", ({ animation }) => started.push({ type: animation.type, duration: animation.source?.duration ?? Number.NaN }));
  await page.getByTestId("job-advance").click();
  await expect.poll(() => started.filter((animation) => animation.type === "CSSTransition").map((animation) => animation.duration)).toContain(parseFloat(MOTION.state.duration));
});

test("[atoms.progress.contrast-more] under increased contrast the groove of a Progress and a Slider gains the strong border as a ring, and has none otherwise", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "chromium emulates the preference");
  const ids = ["progress-md", "progress-line", "slider-md"];
  await page.emulateMedia({ forcedColors: "none", contrast: "no-preference" });
  for (const id of ids) await expectStyle(page.getByTestId(id), { boxShadow: "none" });
  await page.emulateMedia({ forcedColors: "none", contrast: "more" });
  for (const id of ids) await expectStyle(page.getByTestId(id), { boxShadow: strokeRing(tokens.color.border.strong) });
});
