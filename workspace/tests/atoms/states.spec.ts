import { expect, test, type Locator, type Page } from "@playwright/test";

import { insetCast, tokens } from "../../packages/paper-ui/src/tokens";
import { accentProfile, itemProfile } from "../../packages/paper-ui/src/tokens/color-recipes";
import { SHAPE_SOURCE } from "../../packages/paper-ui/src/tokens/shape";
import { SHAPE_RECIPES, strokeRing } from "../../packages/paper-ui/src/tokens/shape-recipes";
import { px, roleDp } from "../support/geometry";
import { openHarness } from "../support/harness";
import { tab } from "../support/keyboard";
import { chooseOption, optionValues } from "../support/select";
import { expectStyle, hoverTint, tint } from "../support/style";

const TINTED = [["solid", "primary", "solid"], ["soft", "primary", "soft"], ["ghost", "primary", "ghost"], ["error", "error", "solid"]] as const;

test.beforeEach(async ({ page }) => {
  await openHarness(page, "states");
});

test("[atoms.button.tint] [atoms.states.hover-table] [atoms.states.atom-table] a hover lays the profile's tint over the Button's own face and gives it back, and a hairline raises its border instead", async ({ page }) => {
  for (const [id, accent, variant] of TINTED) {
    const button = page.getByTestId(id);
    const face = accentProfile(accent, variant).face;
    await page.mouse.move(0, 0);
    await expectStyle(button, { backgroundColor: face, ...tint("transparent") });
    await button.hover();
    await expectStyle(button, { backgroundColor: face, ...tint(hoverTint(accent, variant)) });
    await page.mouse.move(0, 0);
    await expectStyle(button, { backgroundColor: face, ...tint("transparent") });
  }

  const hairline = page.getByTestId("hairline");
  const rest = accentProfile("primary", "hairline");
  if (!("border" in rest.hover)) throw new Error("a hairline rises by its border");
  await page.mouse.move(0, 0);
  await expectStyle(hairline, { borderTopColor: rest.border, ...tint("transparent") });
  await hairline.hover();
  await expectStyle(hairline, { borderTopColor: rest.hover.border, ...tint("transparent") });
});

test("[atoms.button.tint] a selected Button wears its selected face, and a hover over it adds a tint and no border", async ({ page }) => {
  for (const id of ["selected-ghost", "selected-hairline", "current"]) {
    const button = page.getByTestId(id);
    const variant = id === "selected-hairline" ? "hairline" : "ghost";
    const selected = accentProfile("primary", variant).selected!;
    await page.mouse.move(0, 0);
    await expectStyle(button, { backgroundColor: selected.face, color: selected.ink, borderTopColor: selected.border, ...tint("transparent") });
    await button.hover();
    await expectStyle(button, { backgroundColor: selected.face, color: selected.ink, borderTopColor: selected.border, ...tint(itemProfile.hoverTint) });
  }
});

test("[atoms.button.selected] a selected ghost Button draws a line it did not have and keeps its box: the inset gives the line its room", async ({ page }) => {
  const [rest, chosen] = [page.getByTestId("ghost"), page.getByTestId("selected-ghost")];
  const read = (button: Locator) => button.evaluate((element) => {
    const style = getComputedStyle(element);
    return { line: parseFloat(style.borderLeftWidth), inset: parseFloat(style.paddingLeft), height: element.getBoundingClientRect().height };
  });
  const [off, on] = [await read(rest), await read(chosen)];
  expect(off.line).toBe(0);
  expect(on.line).toBe(roleDp(tokens.shape.stroke.border));
  expect(on.inset + on.line).toBe(off.inset + off.line);
  expect(on.height).toBe(off.height);
  await expectStyle(chosen, { borderTopStyle: "solid", borderTopColor: tokens.color.border.base, backgroundColor: tokens.color.accent.primary.soft });
});

test("[atoms.button.selected] [atoms.states.atom-table] announces its selection with aria-pressed and data-selected, and leaves a current item to aria-current", async ({ page }) => {
  for (const id of ["selected-ghost", "selected-hairline"]) {
    await expect(page.getByTestId(id)).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId(id)).toHaveAttribute("data-selected", "true");
  }
  await expect(page.getByTestId("current")).toHaveAttribute("aria-current", "page");
  await expect(page.getByTestId("current")).not.toHaveAttribute("aria-pressed", /.*/);
  await expect(page.getByTestId("ghost")).not.toHaveAttribute("aria-pressed", /.*/);
});

test("[atoms.button.press] [atoms.states.atom-table] a press sinks the Button by one stroke, by the pointer and by Enter alike", async ({ page }) => {
  const sunk = { transform: `translateY(${tokens.motion.role.press.offset})` };
  for (const id of ["solid", "ghost", "icon-button"]) {
    const button = page.getByTestId(id);
    await expectStyle(button, { transform: "none" });
    await button.hover();
    await page.mouse.down();
    await expect(button).toHaveAttribute("data-active", "true");
    await expectStyle(button, sunk);
    await page.mouse.up();
    await expectStyle(button, { transform: "none" });

    await button.focus();
    await page.keyboard.down("Enter");
    await expect(button).toHaveAttribute("data-active", "true");
    await expectStyle(button, sunk);
    await page.keyboard.up("Enter");
    await expect(button).not.toHaveAttribute("data-active", /.*/);
    await expectStyle(button, { transform: "none" });
  }
});

test("[atoms.button.disabled] [atoms.states.atom-table] [atoms.states.priority] every disabled or busy Button, link-styled or not, is dimmed, shows the not-allowed cursor and takes no tint", async ({ page }) => {
  for (const id of ["disabled", "disabled-hairline", "disabled-icon-button", "disabled-link-button", "loading"]) {
    const button = page.getByTestId(id);
    await expect(button).toHaveAttribute("data-disabled", "true");
    await expectStyle(button, { opacity: tokens.color.opacity.disabled, cursor: "not-allowed" });
    await button.hover({ force: true });
    await expectStyle(button, tint("transparent"));
  }
  await expect(page.getByTestId("disabled")).toBeDisabled();
  await expect(page.getByTestId("disabled-link-button")).toHaveAttribute("aria-disabled", "true");
  await expect(page.getByTestId("disabled-link-button")).toHaveAttribute("tabindex", "-1");
});

test("[atoms.states.preview] a preview draws the hover, the press and the keyboard ring a pointer or a key would, keeps the order of states, and leaves a disabled target alone", async ({ page }) => {
  await page.mouse.move(0, 0);
  await expectStyle(page.getByTestId("preview-hover"), { backgroundColor: accentProfile("primary", "solid").face, ...tint(hoverTint("primary", "solid")) });
  await expectStyle(page.getByTestId("preview-hover-hairline"), { borderTopColor: tokens.color.border.hover });
  await expectStyle(page.getByTestId("preview-hover-field"), { borderTopColor: tokens.color.border.hover });
  const selected = accentProfile("primary", "ghost").selected!;
  await expectStyle(page.getByTestId("preview-hover-selected"), { backgroundColor: selected.face, color: selected.ink, borderTopColor: selected.border, ...tint(itemProfile.hoverTint) });
  await expectStyle(page.getByTestId("preview-hover-disabled"), { opacity: tokens.color.opacity.disabled, ...tint("transparent") });
  await expectStyle(page.getByTestId("preview-active"), { transform: `translateY(${tokens.motion.role.press.offset})` });
  await expect(page.locator(":focus")).toHaveCount(0);
  for (const id of ["preview-focus", "preview-focus-field"]) {
    await expectStyle(page.getByTestId(id), { outlineStyle: "solid", outlineColor: tokens.color.interaction.focus, outlineWidth: tokens.shape.focus.width, outlineOffset: tokens.shape.focus.offset });
  }
  await expectStyle(page.getByTestId("solid"), tint("transparent"));
  await expectStyle(page.getByTestId("field"), { borderTopColor: tokens.color.border.base, outlineStyle: "none" });
});

test("[atoms.link.target] a Link drawn as a button looks like the Link: none of the browser's button chrome, and the same letters, ink and underline", async ({ page }) => {
  await openHarness(page, "states");
  const anchor = page.getByTestId("link");
  const button = page.getByTestId("link-as-button");
  await expect(button).toHaveAttribute("type", "button");
  const LOOK = ["color", "fontFamily", "fontSize", "fontWeight", "fontStyle", "lineHeight", "letterSpacing", "textDecorationLine", "textDecorationColor", "textUnderlineOffset", "cursor", "backgroundColor", "backgroundImage", "borderTopWidth", "borderTopStyle", "paddingTop", "paddingLeft", "marginTop", "marginLeft", "textAlign", "borderTopLeftRadius"] as const;
  const look = (target: Locator) => target.evaluate((element, names) => Object.fromEntries(names.map((name) => [name, getComputedStyle(element)[name]])), LOOK);
  expect(await look(button)).toEqual(await look(anchor));
  await expect(button).toHaveCSS("appearance", "none");
});

test("[atoms.button.as-link] a Button drawn as a link wears no underline of the browser's, which its own stylesheet takes off", async ({ page }) => {
  await expect(page.getByTestId("link-button")).toHaveCSS("text-decoration-line", "none");
});

test("[atoms.button.target] [atoms.button.as-link] a disabled link-styled Button does not navigate, and an enabled one does", async ({ page }) => {
  const disabled = page.getByTestId("disabled-link-button");
  await disabled.click({ force: true });
  expect(new URL(page.url()).hash).toBe("");
  await disabled.click({ button: "middle", force: true });
  expect(await disabled.evaluate((node) => !node.dispatchEvent(new MouseEvent("auxclick", { bubbles: true, cancelable: true, button: 1 })))).toBe(true);
  await page.getByTestId("link-button").click();
  expect(new URL(page.url()).hash).toBe("#target");
  expect(page.context().pages()).toHaveLength(1);
});

test("[atoms.button.loading] stays focusable and busy, and neither a key nor a click submits its form", async ({ page }) => {
  const loading = page.getByTestId("loading");
  await expect(loading).toHaveAttribute("aria-busy", "true");
  await expect(loading).toHaveAttribute("aria-disabled", "true");
  await expect(loading).toHaveJSProperty("disabled", false);
  await loading.focus();
  await expect(loading).toBeFocused();

  const submit = page.getByTestId("submit-loading");
  await expect(submit).toHaveJSProperty("disabled", false);
  await submit.focus();
  await expect(submit).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  await submit.click({ force: true });
  await page.getByTestId("name").fill("Baek");
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("form")).toHaveAttribute("data-submits", "0");
});

test("[atoms.button.loading-width] keeps its width, its label's place and its name when it starts to load, with the spinner centred over the label", async ({ page }) => {
  const button = page.getByTestId("swap");
  const measure = () => button.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element.querySelector("[id]") ?? element);
    const text = range.getBoundingClientRect();
    const box = element.getBoundingClientRect();
    const spinner = element.querySelector("[aria-hidden]")?.getBoundingClientRect();
    return { width: box.width, height: box.height, left: text.left, top: text.top, spinner: spinner ? { x: spinner.left + spinner.width / 2 - (box.left + box.width / 2), y: spinner.top + spinner.height / 2 - (box.top + box.height / 2) } : null };
  });
  await expect(button).toHaveAccessibleName("Save changes");
  const idle = await measure();
  await page.getByTestId("swap-toggle").click();
  await expect(button).toHaveAttribute("aria-busy", "true");
  await expect(button).toHaveAccessibleName("Save changes");
  const busy = await measure();
  expect({ width: busy.width, height: busy.height, left: busy.left, top: busy.top }).toEqual({ width: idle.width, height: idle.height, left: idle.left, top: idle.top });
  expect(Math.abs(busy.spinner!.x)).toBeLessThan(1);
  expect(Math.abs(busy.spinner!.y)).toBeLessThan(1);
  await page.getByTestId("swap-toggle").click();
  expect((await measure()).width).toBe(idle.width);
});

test("[atoms.icon-button.selected] an IconButton that is selected carries the same pressed state and chosen face as a selected Button of its variant", async ({ page }) => {
  const icon = page.getByTestId("selected-icon-button");
  await expect(icon).toHaveAttribute("aria-pressed", "true");
  await expect(icon).toHaveAttribute("data-selected", "true");
  const face = (id: string) => page.getByTestId(id).evaluate((element) => { const style = getComputedStyle(element); return { background: style.backgroundColor, border: style.borderTopColor }; });
  expect(await face("selected-icon-button")).toEqual(await face("selected-ghost"));
});

test("[atoms.link.underline] [atoms.states.hover-table] [atoms.states.atom-table] a Link underlines at rest, or only under the pointer when asked, in the link ink", async ({ page }) => {
  const link = page.getByTestId("link");
  const hover = page.getByTestId("link-hover");
  await page.mouse.move(0, 0);
  await expectStyle(link, { color: tokens.color.interaction.link, textDecorationLine: "underline" });
  await expectStyle(hover, { color: tokens.color.interaction.link, textDecorationLine: "none" });
  await hover.hover();
  await expectStyle(hover, { textDecorationLine: "underline" });
  await page.mouse.move(0, 0);
  await expectStyle(hover, { textDecorationLine: "none" });
  const blocked = page.getByTestId("link-hover-disabled");
  await blocked.hover();
  await expectStyle(blocked, { textDecorationLine: "none" });
  await page.mouse.move(0, 0);
});

test("[atoms.link.underline] a link in a documentation page is the Link Atom: underlined at rest, in the link ink, with the Link's corner", async ({ page }) => {
  await page.goto("/docs/atoms");
  const link = page.getByTestId("prose").locator("p a, td a").first();
  await expect(link).toBeVisible();
  await expectStyle(link, { color: tokens.color.interaction.link, textDecorationLine: "underline", borderTopLeftRadius: tokens.shape.radius.text });
});

const FRAMES = ["field", "textarea", "select"] as const;

test("[atoms.field.frame] [atoms.states.hover-table] [atoms.states.atom-table] an input rests on the base border and rises to the hover border, a ghost one has no line at rest or under a pointer, and a status keeps its own border", async ({ page }) => {
  for (const id of FRAMES) {
    const frame = page.getByTestId(id);
    await page.mouse.move(0, 0);
    await expectStyle(frame, { borderTopColor: tokens.color.border.base });
    await frame.hover();
    await expectStyle(frame, { borderTopColor: tokens.color.border.hover });
    await page.mouse.move(0, 0);
    await expectStyle(frame, { borderTopColor: tokens.color.border.base });
  }
  for (const id of FRAMES) {
    const frame = page.getByTestId(`${id}-ghost`);
    await page.mouse.move(0, 0);
    await expectStyle(frame, { borderTopColor: "transparent" });
    await frame.hover();
    await page.evaluate(() => new Promise(requestAnimationFrame));
    // A hover starts a transition from the resting value, so wait it out before reading.
    await frame.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)));
    await expectStyle(frame, { borderTopColor: "transparent" });
  }
  for (const [id, accent] of [["field-error", "error"], ["textarea-error", "error"], ["select-error", "error"], ["field-warning", "warning"]] as const) {
    const frame = page.getByTestId(id);
    await expect(frame).toHaveAttribute("data-status", accent);
    await page.mouse.move(0, 0);
    await expectStyle(frame, { borderTopColor: tokens.color.accent[accent].ink });
    await frame.hover();
    await expectStyle(frame, { borderTopColor: tokens.color.accent[accent].ink });
  }
  await page.mouse.move(0, 0);
});

test("[atoms.field.frame] [atoms.states.hover-table] a disabled input is dimmed, shows the not-allowed cursor over its whole frame and native control, and does not rise under a pointer", async ({ page }) => {
  for (const id of ["field-disabled", "textarea-disabled", "select-disabled"]) {
    const frame = page.getByTestId(id);
    await expect(frame).toHaveAttribute("data-disabled", "true");
    await expectStyle(frame, { opacity: tokens.color.opacity.disabled, cursor: "not-allowed" });
    await frame.hover({ force: true });
    await expectStyle(frame, { borderTopColor: tokens.color.border.base });
  }
  await page.mouse.move(0, 0);
  for (const label of ["Field disabled", "Select disabled", "Textarea disabled"]) {
    const control = page.getByLabel(label, { exact: true });
    await expect(control).toBeDisabled();
    await expectStyle(control, { cursor: "not-allowed" });
  }
  await expectStyle(page.getByTestId("field"), { cursor: "text" });
  await expect(page.getByLabel("Field", { exact: true })).not.toHaveCSS("cursor", "not-allowed");
});

test("[atoms.field.frame] a Field action rests tertiary and answers a pointer with the primary ink, and the toggle of a disabled Field stays drawn and does nothing", async ({ page }) => {
  const clear = page.getByTestId("search").getByRole("button", { name: "Clear" });
  await page.mouse.move(0, 0);
  await expectStyle(clear, { color: tokens.color.ink.tertiary, cursor: "pointer" });
  await clear.hover();
  await expectStyle(clear, { color: tokens.color.ink.primary });
  await page.mouse.move(0, 0);

  const locked = page.getByTestId("locked").getByRole("button", { name: "Show password" });
  await expect(locked).toBeDisabled();
  await expect(locked).toHaveAttribute("data-disabled", "true");
  await expectStyle(locked, { color: tokens.color.ink.tertiary, cursor: "not-allowed" });
  await locked.hover({ force: true });
  await expectStyle(locked, { color: tokens.color.ink.tertiary });
  await locked.click({ force: true });
  await expect(page.getByLabel("Locked", { exact: true })).toHaveAttribute("type", "password");
  await page.getByTestId("field-warning").locator("input").focus();
  for (let i = 0; i < 6; i++) {
    await tab(page);
    await expect(locked).not.toBeFocused();
  }
});

test("[atoms.field.actions] the password toggle flips the field once per press, by pointer and by key, and says so with aria-pressed and a name that does not change", async ({ page }) => {
  const input = page.getByLabel("Secret", { exact: true });
  const toggle = page.getByTestId("secret").getByRole("button", { name: "Show password" });
  await expect(input).toHaveAttribute("type", "password");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(input).toHaveAttribute("type", "text");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(toggle).toHaveAttribute("data-selected", "true");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(input).toHaveAttribute("type", "password");
  await page.keyboard.press("Space");
  await expect(input).toHaveAttribute("type", "text");
  await expect(toggle).toHaveAccessibleName("Show password");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
});

test.describe("on a pointer that cannot hover", () => {
  test.use({ hasTouch: true, isMobile: true });
  test.skip(({ browserName }) => browserName !== "chromium", "only Chromium emulates a touch-only device");

  test("[atoms.button.tint] a tap leaves no tint and no underline behind", async ({ page }) => {
    expect(await page.evaluate(() => matchMedia("(hover: hover)").matches)).toBe(false);
    for (const id of ["solid", "ghost", "icon-button"]) {
      await page.getByTestId(id).tap();
      await expectStyle(page.getByTestId(id), tint("transparent"));
    }
    await page.getByTestId("hairline").tap();
    await expectStyle(page.getByTestId("hairline"), { borderTopColor: accentProfile("primary", "hairline").border });
    await page.getByTestId("link-hover").tap();
    await expectStyle(page.getByTestId("link-hover"), { textDecorationLine: "none" });
  });

  test("[atoms.field.frame] a tap raises no input border and leaves a Field action its resting ink", async ({ page }) => {
    const settled = (target: Locator) => target.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)));
    const toggle = page.getByTestId("secret").getByRole("button", { name: "Show password" });
    await toggle.tap();
    await settled(toggle);
    await expectStyle(toggle, { color: tokens.color.ink.tertiary });
    for (const id of FRAMES) {
      const frame = page.getByTestId(id);
      await frame.tap();
      await settled(frame);
      await expectStyle(frame, { borderTopColor: tokens.color.border.base });
    }
  });
});

test("[atoms.button.badge] a badge hangs over the button's corner without changing its size, on the far side in RTL, and a press on it is the button's", async ({ page }) => {
  const plain = (await page.getByTestId("icon-button").boundingBox())!;
  const button = page.getByTestId("counted");
  const box = (await button.boundingBox())!;
  expect([box.width, box.height]).toEqual([plain.width, plain.height]);
  const count = (await page.getByTestId("count").boundingBox())!;
  expect(count.y).toBeLessThan(box.y);
  expect(count.x + count.width).toBeGreaterThan(box.x + box.width);
  const rtl = (await page.getByTestId("counted-rtl").boundingBox())!;
  const countRtl = (await page.getByTestId("count-rtl").boundingBox())!;
  expect(countRtl.x).toBeLessThan(rtl.x);
  const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.closest("button")?.getAttribute("data-testid"), [count.x + count.width / 2, count.y + count.height / 2]);
  expect(hit).toBe("counted");
});

test("[atoms.icon-button.keeps-square] an IconButton holds its square when its row runs out of room", async ({ page }) => {
  for (const id of ["crowded-one", "crowded-two", "crowded-three"]) {
    const box = (await page.getByTestId(id).boundingBox())!;
    expect(box.width, id).toBe(box.height);
  }
});

test("[atoms.select.natural-width] a Select with no width of its own is as wide as its longest option, and one with a width fills it", async ({ page }) => {
  const auto = page.getByTestId("select-auto");
  const trigger = auto.getByRole("combobox");
  const room = await trigger.evaluate((button: HTMLElement) => {
    const style = getComputedStyle(button);
    const canvas = document.createElement("canvas").getContext("2d")!;
    canvas.font = style.font;
    const widest = Math.max(...[...button.parentElement!.querySelector("select")!.options].map((option) => canvas.measureText(option.text).width));
    return { widest, inner: button.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd) };
  });
  expect(room.inner).toBeGreaterThan(room.widest - 3);
  const width = (await auto.boundingBox())!.width;
  const values = await optionValues(trigger);
  for (const value of [values.at(-1)!, values[0]!]) {
    await chooseOption(trigger, value);
    expect((await auto.boundingBox())!.width, value).toBe(width);
  }

  const frame = (await page.getByTestId("select-fills").boundingBox())!;
  expect(frame.width).toBe(320);
  const button = (await page.getByTestId("select-fills").getByRole("combobox").boundingBox())!;
  expect(button.width).toBe(frame.width - 2 * SHAPE_SOURCE.stroke.border);
  expect(button.height).toBe(frame.height - 2 * SHAPE_SOURCE.stroke.border);
});

test("[atoms.button.justify] justify moves a wide button's content along it, over the root's own centring", async ({ page }) => {
  await openHarness(page, "states");
  await expect(page.getByTestId("justify-default")).toHaveCSS("justify-content", "center");
  const offsets = async (id: string) => page.getByTestId(id).evaluate((node) => {
    const box = node.getBoundingClientRect();
    const [first, second] = [node.children[0]!.getBoundingClientRect(), node.children[1]!.getBoundingClientRect()];
    return { start: first.left - box.left, end: box.right - second.right };
  });
  const start = await offsets("justify-start");
  const center = await offsets("justify-center");
  const end = await offsets("justify-end");
  const between = await offsets("justify-between");
  expect(start.start).toBeLessThan(center.start);
  expect(end.end).toBeLessThan(center.end);
  expect(center.start).toBeCloseTo(center.end, 0);
  expect(between.start).toBeCloseTo(start.start, 0);
  expect(between.end).toBeCloseTo(end.end, 0);
});

test.describe("the selection marks", () => {
  const { color } = tokens;
  const ring = (ink: string) => ({ boxShadow: strokeRing(ink) });

  test.beforeEach(async ({ page }) => {
    await openHarness(page, "marks");
  });

  test("[atoms.mark.ring] [atoms.states.atom-table] an unchecked Checkbox and Radio rest on their white face in the base line, a hover leaves them there, and a checked one wears the primary solid", async ({ page }) => {
    for (const id of ["checkbox-md", "radio-md"]) {
      const mark = page.getByTestId(id);
      await page.mouse.move(0, 0);
      await expectStyle(mark, { backgroundColor: color.control.mark, borderTopColor: color.border.base });
      await mark.hover();
      await expectStyle(mark, { backgroundColor: color.control.mark, borderTopColor: color.border.base });
    }
    await expectStyle(page.getByTestId("checkbox-on"), { backgroundColor: color.accent.primary.solid, borderTopColor: color.accent.primary.solid });
    await expectStyle(page.getByTestId("checkbox-mixed"), { backgroundColor: color.accent.primary.solid, borderTopColor: color.accent.primary.solid });
    await expectStyle(page.getByTestId("radio-on"), { backgroundColor: color.accent.primary.solid, borderTopColor: color.accent.primary.solid });
  });

  test("[atoms.mark.ring] an off Switch is its grooved track with no ring, an error's ring is part of its own box, and an on one is the primary solid", async ({ page }) => {
    const off = page.getByTestId("switch-md");
    await expectStyle(off, { backgroundColor: color.control.track, boxShadow: insetCast.boxShadow });
    const box = await off.boundingBox();
    expect(box!.width, "the ring adds no size").toBe(roleDp(SHAPE_RECIPES.switch.width.md));
    expect(box!.height).toBe(roleDp(SHAPE_RECIPES.switch.height.md));
    await expectStyle(page.getByTestId("switch-on"), { backgroundColor: color.accent.primary.solid, ...ring("transparent") });
    await off.check();
    await expectStyle(off, { backgroundColor: color.accent.primary.solid, ...ring("transparent") });
    await off.uncheck();
    await expectStyle(off, { backgroundColor: color.control.track, boxShadow: insetCast.boxShadow });
  });

  test("[atoms.mark.ring] an error draws the unchecked ring in the error ink and leaves what is checked as it was", async ({ page }) => {
    await expectStyle(page.getByTestId("checkbox-error"), { backgroundColor: color.control.mark, borderTopColor: color.accent.error.ink });
    await expectStyle(page.getByTestId("radio-error"), { borderTopColor: color.accent.error.ink });
    await expectStyle(page.getByTestId("switch-error"), { backgroundColor: color.control.track, ...ring(color.accent.error.ink) });
    await expectStyle(page.getByTestId("checkbox-error-on"), { backgroundColor: color.accent.primary.solid, borderTopColor: color.accent.primary.solid });
    for (const id of ["checkbox-error", "radio-error", "switch-error"]) {
      await expect(page.getByTestId(id)).toHaveAttribute("aria-invalid", "true");
      await expect(page.getByTestId(id)).toHaveAttribute("data-status", "error");
    }
  });

  test("[atoms.mark.press] a pointer pressing a mark rings it in the active tint over the focus ring's room, letting go takes it away, and the keyboard's press keeps the ring", async ({ page }) => {
    const { focus } = tokens.shape;
    const halo = { outlineStyle: "solid", outlineWidth: `calc(${focus.width} + ${focus.offset})`, outlineOffset: "0px", outlineColor: color.interaction.active };
    const pressOn = async (mark: Locator) => {
      const box = (await mark.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
    };
    for (const id of ["checkbox-md", "radio-md", "switch-md", "checkbox-on", "switch-on"]) {
      const mark = page.getByTestId(id);
      await expectStyle(mark, { outlineStyle: "none" });
      await pressOn(mark);
      await expectStyle(mark, halo);
      await page.mouse.up();
      await expectStyle(mark, { outlineStyle: "none" });
    }
    const disabled = page.getByTestId("checkbox-disabled");
    await pressOn(disabled);
    await expectStyle(disabled, { outlineStyle: "none" });
    await page.mouse.up();
    const keyed = page.getByTestId("checkbox-md");
    await keyed.evaluate((element) => {
      const tabbable = [...document.querySelectorAll<HTMLElement>("button, a[href], input, [tabindex]")].filter((candidate) => !candidate.hasAttribute("disabled") && candidate.tabIndex >= 0);
      tabbable[tabbable.indexOf(element as HTMLElement) - 1]?.focus();
    });
    await tab(page);
    await expect(keyed).toHaveAttribute("data-focus-visible", "true");
    await page.keyboard.down("Space");
    await expectStyle(keyed, { outlineColor: color.interaction.focus, outlineWidth: focus.width, outlineOffset: focus.offset });
    await page.keyboard.up("Space");
  });

  test("[atoms.mark.disabled] a disabled mark, off or on, is dimmed by the opacity role and shows the not-allowed cursor", async ({ page }) => {
    for (const id of ["checkbox-disabled", "checkbox-on-disabled", "radio-disabled", "radio-on-disabled", "switch-disabled", "switch-on-disabled"]) {
      await expect(page.getByTestId(id)).toBeDisabled();
      await expect(page.getByTestId(id)).toHaveAttribute("data-disabled", "true");
      await expectStyle(page.getByTestId(id), { opacity: color.opacity.disabled, cursor: "not-allowed" });
    }
    for (const id of ["checkbox-md", "radio-md", "switch-md"]) await expectStyle(page.getByTestId(id), { opacity: "1", cursor: "pointer" });
  });

  const halfTarget = SHAPE_SOURCE.target.min / 2;
  const inside = halfTarget - 0.5;
  const outside = halfTarget + 2;
  const owner = (page: Page, x: number, y: number) =>
    page.evaluate(([px, py]) => document.elementFromPoint(px!, py!)?.closest("input")?.getAttribute("data-testid") ?? null, [x, y]);

  for (const kind of ["checkbox", "radio", "switch"]) {
    test(`[atoms.mark.target] [foundations.shape.hit-area] a pointer inside the minimum target around a ${kind}'s centre hits it at every size, and one past it does not`, async ({ page }) => {
      for (const size of ["sm", "md", "lg"]) {
        const id = `${kind}-${size}`;
        const mark = page.getByTestId(id);
        await mark.scrollIntoViewIfNeeded();
        const box = (await mark.boundingBox())!;
        const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
        for (const [dx, dy] of [[0, 0], [-inside, 0], [inside, 0], [0, -inside], [0, inside]] as const) {
          expect(await owner(page, x + dx, y + dy), `${id} at ${dx},${dy}`).toBe(id);
        }
        for (const [dx, dy] of [[0, -outside], [0, outside]] as const) expect(await owner(page, x + dx, y + dy), `${id} at ${dx},${dy}`).not.toBe(id);
        if (kind !== "switch") for (const dx of [-outside, outside]) expect(await owner(page, x + dx, y), `${id} at ${dx},0`).not.toBe(id);
      }
    });
  }

  test("[atoms.mark.target] [atoms.states.atom-table] a press in the hit area outside the visible box toggles the mark", async ({ page }) => {
    const box = (await page.getByTestId("checkbox-sm").boundingBox())!;
    await page.mouse.click(box.x + roleDp(SHAPE_RECIPES.target.selection.sm) + 0.5, box.y + box.height / 2);
    await expect(page.getByTestId("checkbox-sm")).toBeChecked();
    const track = (await page.getByTestId("switch-sm").boundingBox())!;
    await page.mouse.click(track.x + track.width / 2, track.y + roleDp(SHAPE_RECIPES.target.switchBlock.sm) + 0.5);
    await expect(page.getByTestId("switch-sm")).toBeChecked();
  });

  test("[atoms.divider.border] a Divider is one border wide, in the border role it is given, and takes up no more room than the line", async ({ page }) => {
    const rule = (id: string) => page.getByTestId(id).evaluate((element) => {
      const style = getComputedStyle(element);
      return { height: element.getBoundingClientRect().height, width: element.getBoundingClientRect().width, top: style.borderTopWidth, topStyle: style.borderTopStyle, start: style.borderInlineStartWidth };
    });
    const { border } = SHAPE_SOURCE.stroke;
    expect(await rule("divider")).toMatchObject({ height: border, width: 160, top: px(border), topStyle: "solid" });
    expect(await rule("divider-vertical")).toMatchObject({ width: border, start: px(border) });
    await expectStyle(page.getByTestId("divider"), { borderTopColor: color.border.base });
    await expectStyle(page.getByTestId("divider-strong"), { borderTopColor: color.border.strong });
    await expectStyle(page.getByTestId("divider-vertical"), { borderInlineStartColor: color.border.base });
  });
});
