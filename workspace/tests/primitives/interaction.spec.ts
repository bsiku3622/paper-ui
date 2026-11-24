import { expect, test, type Locator, type Page } from "@playwright/test";

import { THEME_ATTRIBUTE, tokens } from "../../packages/paper-ui/src/tokens";
import { LAYOUT_SOURCE } from "../../packages/paper-ui/src/tokens/layout";
import { accentProfile } from "../../packages/paper-ui/src/tokens/color-recipes";
import { SHAPE_SOURCE } from "../../packages/paper-ui/src/tokens/shape";
import { chooseProp, openHarness, openPlayground } from "../support/harness";
import { tab } from "../support/keyboard";
import { expectStyle } from "../support/style";

const tint = (color: string) => ({ backgroundImage: `linear-gradient(${color}, ${color})` });
const solid = accentProfile("primary", "solid");

const dragBy = async (page: Page, locator: ReturnType<Page["locator"]>, x: number, y: number, release = true) => {
  await locator.scrollIntoViewIfNeeded();
  const box = (await locator.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + x, box.y + box.height / 2 + y, { steps: 5 });
  if (release) await page.mouse.up();
};

test("[primitives.pressable.input-paths] [primitives.pressable.state] press normalizes mouse, Enter, and Space and exposes focus state", async ({ page }) => {
  await openPlayground(page, "pressable", "Pressable");
  const button = page.getByTestId("press-example");
  await button.click();
  await expect(page.getByText("실행: 1", { exact: true })).toBeVisible();
  await tab(page);
  await tab(page, { shift: true });
  await expect(button).toBeFocused();
  await expect(button).toHaveAttribute("data-focus-visible", "true");
  await page.keyboard.press("Enter");
  await page.keyboard.down("Space");
  await expect(button).toHaveAttribute("data-active", "true");
  await page.keyboard.up("Space");
  await expect(page.getByText("실행: 3", { exact: true })).toBeVisible();
  await page.getByRole("switch", { name: "disabled", exact: true }).check();
  await expect(button).toBeDisabled();
});

test("[atoms.button.target] the Floating example's trigger and close are hairline Buttons at control height, and still open and close the panel", async ({ page }) => {
  await openPlayground(page, "floating", "Floating");
  const trigger = page.getByRole("button", { name: "설정 열기", exact: true });
  await expectStyle(trigger, { height: tokens.shape.control.height.md, borderTopStyle: "solid", borderTopWidth: tokens.shape.stroke.border, borderTopColor: accentProfile("primary", "hairline").border });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "설정", exact: true });
  await expect(dialog).toBeVisible();
  const close = page.getByRole("button", { name: "설정 닫기", exact: true });
  await expectStyle(close, { height: tokens.shape.control.height.md, borderTopStyle: "solid", borderTopWidth: tokens.shape.stroke.border });
  await close.click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("[primitives.selectable.input-paths] selection survives press releases and follows keyboard input", async ({ page }) => {
  await openPlayground(page, "selectable", "Selectable");
  const button = page.getByTestId("select-example");
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect(button).toHaveAttribute("data-selected", "true");
  await page.keyboard.press("Space");
  await expect(button).toHaveAttribute("aria-pressed", "false");
});

test("[primitives.paint.hover] [atoms.states.value-attributes] a hoverable Paint takes its tint under a pointer that can hover, and a blocked one does not", async ({ page }) => {
  await openPlayground(page, "paint", "Paint");
  const element = page.getByTestId("paint-example");
  await expect(element).toHaveCSS("background-image", "none");
  await element.hover();
  await expect(element).toHaveCSS("background-image", "none");
  await page.getByRole("switch", { name: "hoverable", exact: true }).check();
  await page.mouse.move(0, 0);
  await expectStyle(element, tint("transparent"));
  await element.hover();
  if (!("tint" in solid.hover)) throw new Error("a solid face answers a hover with a tint");
  await expectStyle(element, tint(solid.hover.tint));
  await page.mouse.move(0, 0);
  await expectStyle(element, tint("transparent"));
  await page.getByRole("switch", { name: "aria-disabled", exact: true }).check();
  await element.hover();
  await expectStyle(element, tint("transparent"));
});

test.describe("on a pointer that cannot hover", () => {
  test.use({ hasTouch: true, isMobile: true });
  test.skip(({ browserName }) => browserName !== "chromium", "only Chromium emulates a touch-only device");

  test("[primitives.paint.hover] a hoverable Paint never takes the tint, whatever the tap leaves behind", async ({ page }) => {
    await openPlayground(page, "paint", "Paint");
    expect(await page.evaluate(() => matchMedia("(hover: hover)").matches)).toBe(false);
    const element = page.getByTestId("paint-example");
    await page.getByRole("switch", { name: "hoverable", exact: true }).check();
    await element.tap();
    await expectStyle(element, tint("transparent"));
  });
});

test("[primitives.draggable.input-paths] [primitives.draggable.handle] handle moves the entire box while content and internal actions remain independent", async ({ page }) => {
  await openPlayground(page, "draggable", "Draggable");
  const panel = page.getByTestId("moving-panel");
  const before = (await panel.boundingBox())!;
  await page.getByRole("button", { name: "내부 버튼: 0" }).click();
  await expect(page.getByRole("button", { name: "내부 버튼: 1" })).toBeVisible();
  await dragBy(page, page.getByText("이동할 박스", { exact: true }), 25, 15);
  await expect(page.getByTestId("position")).toHaveText("x: 0, y: 0");
  await dragBy(page, page.getByRole("button", { name: "패널 이동", exact: true }).locator("svg"), 35, 20);
  await expect(page.getByTestId("position")).toHaveText("x: 35, y: 20");
  const after = (await panel.boundingBox())!;
  expect(after.x - before.x).toBeCloseTo(35, 1);
  expect(after.y - before.y).toBeCloseTo(20, 1);
});

test("[primitives.draggable.input-paths] move supports Escape cancellation, keyboard movement, disabled and axis restrictions", async ({ page }) => {
  await openPlayground(page, "draggable", "Draggable");
  const handle = page.getByRole("button", { name: "패널 이동", exact: true });
  await dragBy(page, handle, 30, 20, false);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(page.getByTestId("position")).toHaveText("x: 0, y: 0");
  await handle.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByTestId("position")).not.toHaveText("x: 0, y: 0");
  await chooseProp(page, "axis", "x");
  const before = await page.getByTestId("position").textContent();
  await handle.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByTestId("position")).toHaveText(before!);
  await page.getByRole("switch", { name: "disabled", exact: true }).check();
  await expect(handle).toBeDisabled();
});

test("[primitives.draggable.input-paths] [primitives.draggable.handle] a live handle moves its panel, the control for the two below", async ({ page }) => {
  await openHarness(page, "drag");
  await dragBy(page, page.getByTestId("live"), 30, 20);
  await expect(page.getByTestId("live-panel")).not.toHaveAttribute("data-x", "0");
  await expect(page.getByTestId("live-panel")).toHaveAttribute("data-starts", "1");
});

for (const id of ["off-button", "off-div"]) {
  test(`[primitives.draggable.input-paths] [primitives.draggable.handle] a handle switched off by itself takes no pointer drag and no arrow key (${id})`, async ({ page }) => {
    await openHarness(page, "drag");
    const handle = page.getByTestId(id);
    const panel = page.getByTestId(`${id}-panel`);
    await dragBy(page, handle, 30, 20);
    await handle.focus();
    await page.keyboard.press("ArrowRight");
    await expect(panel).toHaveAttribute("data-x", "0");
    await expect(panel).toHaveAttribute("data-starts", "0");
    await expect(handle).toHaveAttribute("data-disabled", "true");
  });
}

test("[primitives.draggable.input-paths] a disabled Draggable shows the not-allowed cursor on its surface and on its handle", async ({ page }) => {
  await openPlayground(page, "draggable", "Draggable");
  const panel = page.getByTestId("moving-panel");
  const handle = page.getByRole("button", { name: "패널 이동", exact: true });
  await chooseProp(page, "activation", "surface");
  await expect(panel).not.toHaveAttribute("data-disabled", "true");
  await expect(panel).toHaveCSS("cursor", "grab");
  await page.getByRole("switch", { name: "disabled", exact: true }).check();
  await expect(panel).toHaveAttribute("data-disabled", "true");
  await expect(panel).toHaveCSS("cursor", "not-allowed");
  await expect(handle).toBeDisabled();
  await expect(handle).toHaveCSS("cursor", "not-allowed");
});

test("[primitives.droppable.input-paths] a disabled Droppable shows the not-allowed cursor", async ({ page }) => {
  await openPlayground(page, "droppable", "Droppable");
  const target = page.getByRole("button", { name: "항목 받기", exact: true });
  await expect(target).not.toHaveCSS("cursor", "not-allowed");
  await page.getByRole("switch", { name: "disabled", exact: true }).check();
  await expect(target).toHaveAttribute("data-disabled", "true");
  await expect(target).toHaveAttribute("aria-disabled", "true");
  await expect(target).toHaveCSS("cursor", "not-allowed");
});

test("[primitives.droppable.input-paths] [primitives.draggable.transfer] transfer drag accepts native data through a dedicated handle", async ({ page }) => {
  await openPlayground(page, "droppable", "Droppable");
  const handle = page.getByRole("button", { name: "항목 전달", exact: true });
  await expect(handle).toHaveAttribute("draggable", "true");
  await handle.dragTo(page.getByRole("button", { name: "항목 받기", exact: true }));
  await expect(page.getByText("받음: Paper item", { exact: true })).toBeVisible();
});

test("[primitives.draggable.transfer] the item tells its drag starting, moving and ending, and the end says what the drop did", async ({ page, browserName }) => {
  await openHarness(page, "drag");
  const item = page.getByTestId("item");
  await page.getByTestId("send").dragTo(page.getByTestId("takes"));
  const events = async () => runs(((await item.getAttribute("data-events")) ?? "").split(" ").filter(Boolean));
  // Playwright drives a drag differently by engine: only Chromium sends the moves and leaves a dropEffect on dragend.
  if (browserName === "chromium") await expect.poll(events).toEqual(["dragstart", "dragmove", "dragend:copy"]);
  else await expect.poll(async () => (await events()).filter((event) => event !== "dragmove")).toEqual(["dragstart", expect.stringMatching(/^dragend/)]);
});

test("[primitives.droppable.input-paths] [primitives.droppable.options] a target takes the drop its getDropOperation allows, refuses the one it cancels, and takes nothing while it is disabled", async ({ page }) => {
  await openHarness(page, "drag");
  const send = page.getByTestId("send");
  const drops = (id: string) => page.getByTestId(id).getAttribute("data-drops");
  await send.dragTo(page.getByTestId("takes"));
  await expect.poll(() => drops("takes")).toBe("1");
  await send.dragTo(page.getByTestId("refuses"));
  await send.dragTo(page.getByTestId("off"));
  await send.dragTo(page.getByTestId("takes"));
  await expect.poll(() => drops("takes")).toBe("2");
  expect(await drops("refuses")).toBe("0");
  expect(await drops("off")).toBe("0");
});

const dragFrom = async (page: Page, source: Locator) => {
  await source.scrollIntoViewIfNeeded();
  const box = (await source.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
};

const runs = (events: string[]) => events.filter((event, index) => event !== events[index - 1]);

test("[primitives.droppable.options] [primitives.state.emitters] [primitives.draggable.transfer] a target tells a drag entering, moving, hovering and leaving, in that order, and the point it is at decides its operation", async ({ page }) => {
  await openHarness(page, "drag");
  const target = page.getByTestId("lifecycle");
  const events = async () => runs(((await target.getAttribute("data-events")) ?? "").split(" ").filter(Boolean));
  await target.scrollIntoViewIfNeeded();
  await dragFrom(page, page.getByTestId("send"));
  const to = (await target.boundingBox())!;
  const left = { x: to.x + to.width / 4, y: to.y + to.height / 2 };
  const right = { x: to.x + (to.width * 3) / 4, y: to.y + to.height / 2 };
  await page.mouse.move(left.x, left.y, { steps: 5 });
  await page.mouse.move(left.x + 2, left.y, { steps: 2 });
  await expect.poll(events).toEqual(["dropenter", "dropmove"]);
  await expect(target).toHaveAttribute("data-drop-target", "true");
  const [x, y] = (await target.getAttribute("data-point"))!.split(",").map(Number) as [number, number];
  expect(x).toBeCloseTo(to.width / 4 + 2, 0);
  expect(y).toBeCloseTo(to.height / 2, 0);
  await expect(target).toHaveAttribute("data-allowed", "copy link");
  await expect.poll(events).toEqual(["dropenter", "dropmove", "dropactivate"]);
  await page.mouse.move(right.x, right.y, { steps: 2 });
  await expect.poll(events).toEqual(["dropenter", "dropmove", "dropactivate", "dropexit"]);
  await expect(target).not.toHaveAttribute("data-drop-target", /.*/);
  await page.mouse.move(left.x, left.y, { steps: 2 });
  await page.mouse.up();
  await expect.poll(events).toEqual(["dropenter", "dropmove", "dropactivate", "dropexit", "dropenter", "dropmove", "drop", "dropexit"]);
});

test("[primitives.droppable.input-paths] [primitives.draggable.transfer] transfer and drop have a keyboard path", async ({ page }) => {
  await openPlayground(page, "droppable", "Droppable");
  const handle = page.getByRole("button", { name: "항목 전달", exact: true });
  await handle.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("여기에 놓으세요", { exact: true })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByText("받음: Paper item", { exact: true })).toBeVisible();
});

test("[primitives.selectable-group.multiple] group selection separates focus, supports multiple and removes unavailable keys", async ({ page }) => {
  await page.goto("/playground/selectable-group");
  const group = page.getByRole("group", { name: "정렬 선택", exact: true });
  const left = group.getByRole("button", { name: "왼쪽", exact: true });
  const center = group.getByRole("button", { name: "가운데", exact: true });
  await left.focus();
  await page.keyboard.press("ArrowRight");
  await expect(center).toBeFocused();
  await expect(left).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Space");
  await expect(left).toHaveAttribute("aria-pressed", "false");
  await chooseProp(page, "selectionMode", "multiple");
  await left.click();
  await group.getByRole("button", { name: "오른쪽", exact: true }).click();
  await expect(page.getByText("선택: center, left, right", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "오른쪽 제거", exact: true }).click();
  await expect(page.getByText("선택: center, left", { exact: true })).toBeVisible();
  await page.getByRole("switch", { name: "disabled", exact: true }).check();
  await expect(left).toBeDisabled();
  await expect(group.locator('[tabindex="0"]')).toHaveCount(0);
});

test("[primitives.floating.portal] popover portals, anchors, dismisses and restores focus", async ({ page }) => {
  await page.goto("/playground/floating");
  const trigger = page.getByRole("button", { name: "설정 열기", exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "설정", exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "설정", exact: true })).toBeFocused();
  expect(await dialog.evaluate((element) => !document.querySelector("#root")?.contains(element))).toBe(true);
  await expect(dialog.locator("xpath=..")).toHaveCSS("display", "contents");
  expect(await dialog.getAttribute("data-placement")).toMatch(/top|bottom/);
  const triggerBox = (await trigger.boundingBox())!;
  const contentBox = (await dialog.boundingBox())!;
  expect(Math.abs(contentBox.x - triggerBox.x)).toBeLessThan(20);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.getByRole("heading", { name: "Floating", exact: true }).click();
  await expect(dialog).toHaveCount(0);
});

test("[primitives.floating.portal] [primitives.portal.root] [primitives.floating.portal-container] a popover opened inside a themed Surface stands at the overlay tier, in a body-level root that carries the opener's mode", async ({ page }) => {
  await openHarness(page, "theme");
  await page.getByTestId("ink-trigger").click();
  const panel = page.getByRole("dialog", { name: "Ink panel" });
  await expect(panel).toHaveCSS("z-index", String(LAYOUT_SOURCE.elevation.tier.overlay.z));
  const root = panel.locator(`xpath=ancestor::*[@${THEME_ATTRIBUTE}][1]`);
  await expect(root).toHaveAttribute(THEME_ATTRIBUTE, "dark");
  await expect(root).toHaveCSS("display", "contents");
  expect(await root.evaluate((element) => element.parentElement === document.body)).toBe(true);
  await expect(panel).toHaveCSS("color-scheme", "dark");
});

test("[primitives.floating.nesting] [primitives.floating.focus-restore] nested modal closes only the top panel, contains focus and restores each trigger", async ({ page }) => {
  await page.goto("/playground/floating");
  await chooseProp(page, "presentation", "modal");
  const trigger = page.getByRole("button", { name: "설정 열기", exact: true });
  await trigger.click();
  const outer = page.getByRole("dialog", { name: "설정", exact: true });
  await expect(outer).toHaveAttribute("aria-modal", "true");
  expect(await page.locator("html").evaluate((element) => getComputedStyle(element).overflow)).toBe("hidden");
  expect(await trigger.evaluate((element) => !!element.closest("[inert]"))).toBe(true);
  const innerTrigger = outer.getByRole("button", { name: "확인 창 열기", exact: true });
  await innerTrigger.click();
  const inner = page.getByRole("dialog", { name: "중첩 확인", exact: true });
  await expect(inner).toBeVisible();
  const close = inner.getByRole("button", { name: "확인 창 닫기", exact: true });
  await expect(close).toBeFocused();
  await tab(page);
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(inner).toHaveCount(0);
  await expect(outer).toBeVisible();
  await expect(innerTrigger).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(outer).toHaveCount(0);
  await expect(trigger).toBeFocused();
  expect(await trigger.evaluate((element) => !!element.closest("[inert]"))).toBe(false);
  expect(await page.locator("html").evaluate((element) => getComputedStyle(element).overflow)).not.toBe("hidden");
});

test("[primitives.floating.dismiss] outside dismissal can be disabled while Escape remains available", async ({ page }) => {
  await page.goto("/playground/floating");
  await page.getByRole("switch", { name: "dismissable", exact: true }).uncheck();
  await page.getByRole("button", { name: "설정 열기", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "설정", exact: true });
  await page.getByRole("heading", { name: "Floating", exact: true }).click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("textbox", { name: "표시 이름", exact: true }).focus();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

const gapOf = async (trigger: Locator, panel: Locator) => {
  await expect(panel).not.toHaveAttribute("data-presence", /.*/);
  const [from, to] = [(await trigger.boundingBox())!, (await panel.boundingBox())!];
  return (await panel.getAttribute("data-placement")) === "top" ? from.y - (to.y + to.height) : to.y - (from.y + from.height);
};

test("[primitives.floating.geometry] a popover keeps the sm gap from its trigger, and the step that offset names", async ({ page }) => {
  await page.goto("/playground/floating");
  const trigger = page.getByRole("button", { name: "설정 열기", exact: true });
  const panel = page.getByRole("dialog", { name: "설정", exact: true });
  const gone = page.locator("[data-presentation]");
  await trigger.click();
  await expect(panel).toBeVisible();
  expect(await gapOf(trigger, panel)).toBeCloseTo(SHAPE_SOURCE.space.sm, 1);
  await page.keyboard.press("Escape");
  await expect(gone).toHaveCount(0);
  await chooseProp(page, "offset", "md");
  await trigger.click();
  await expect(panel).toBeVisible();
  expect(await gapOf(trigger, panel)).toBeCloseTo(SHAPE_SOURCE.space.md, 1);
  await page.keyboard.press("Escape");
  await expect(gone).toHaveCount(0);
  await chooseProp(page, "offset", "none");
  await trigger.click();
  await expect(panel).toBeVisible();
  expect(await gapOf(trigger, panel)).toBeCloseTo(0, 1);
});

test("[primitives.floating.geometry] a popover opened while its trigger is still held down keeps the sm gap once the trigger is back up", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/playground/floating");
  const trigger = page.getByRole("button", { name: "설정 열기", exact: true });
  const panel = page.getByRole("dialog", { name: "설정", exact: true });
  const rest = (await trigger.boundingBox())!;
  await page.mouse.move(rest.x + rest.width / 2, rest.y + rest.height / 2);
  await page.mouse.down();
  await expect.poll(async () => (await trigger.boundingBox())!.y).toBeGreaterThan(rest.y);
  await trigger.evaluate((element) => (element as HTMLElement).click());
  await expect(panel).toBeVisible();
  await page.mouse.move(rest.x + rest.width / 2, rest.y - rest.height);
  await page.mouse.up();
  await expect.poll(async () => (await trigger.boundingBox())!.y).toBe(rest.y);
  await expect(panel).toHaveAttribute("data-placement", "bottom");
  await expect(panel).not.toHaveAttribute("data-presence", /.*/);
  await expect.poll(async () => (await panel.boundingBox())!.y - (rest.y + rest.height)).toBeCloseTo(SHAPE_SOURCE.space.sm, 1);
});

for (const [dir, side] of [["ltr", "left"], ["rtl", "right"]] as const) {
  test(`[primitives.floating.content-state] [primitives.floating.content-options] a panel placed at the start stands on the ${side} of its anchor under ${dir}, and says start`, async ({ page }) => {
    await openHarness(page, "elevation", { placed: dir });
    const panel = page.getByTestId("placed");
    await expect(panel).toHaveAttribute("data-placement", "start");
    await expect(panel).not.toHaveAttribute("data-presence", /.*/);
    const [from, to] = [(await page.getByTestId("anchor").boundingBox())!, (await panel.boundingBox())!];
    if (side === "left") expect(to.x + to.width).toBeLessThanOrEqual(from.x);
    else expect(to.x).toBeGreaterThanOrEqual(from.x + from.width);
  });
}

test("[primitives.floating.content-options] a panel with no room on its side flips to the other, unless flip is off", async ({ page }) => {
  await openHarness(page, "elevation", { flipped: "on" });
  await expect(page.getByTestId("flipped")).toHaveAttribute("data-placement", "bottom");
  await openHarness(page, "elevation", { flipped: "off" });
  await expect(page.getByTestId("flipped")).toHaveAttribute("data-placement", "top");
});

test("[primitives.floating.geometry] a popover pushed against the viewport edge keeps the gutter from it", async ({ page }) => {
  await page.goto("/playground/floating");
  const trigger = page.getByRole("button", { name: "설정 열기", exact: true });
  await trigger.evaluate((element) => { Object.assign(element.style, { position: "fixed", top: "120px", insetInlineEnd: "0" }); });
  await trigger.click();
  const panel = page.getByRole("dialog", { name: "설정", exact: true });
  await expect(panel).toBeVisible();
  await expect(panel).not.toHaveAttribute("data-presence", /.*/);
  const right = await panel.evaluate((element) => element.getBoundingClientRect().right);
  const edge = await page.evaluate(() => document.documentElement.clientWidth);
  expect(edge - right).toBeCloseTo(SHAPE_SOURCE.space.lg, 1);
});

test("[primitives.floating.presentation] [primitives.floating.content-state] a popover says where it settled beside its trigger, and a modal is placed against nothing", async ({ page }) => {
  await page.goto("/playground/floating");
  await page.getByRole("button", { name: "설정 열기", exact: true }).click();
  const panel = page.getByRole("dialog", { name: "설정", exact: true });
  await expect(panel).toHaveAttribute("data-presentation", "popover");
  await expect(panel).toHaveAttribute("data-placement", /^(top|bottom)$/);
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-presentation]")).toHaveCount(0);
  await chooseProp(page, "presentation", "modal");
  await page.getByRole("button", { name: "설정 열기", exact: true }).click();
  await expect(panel).toHaveAttribute("data-presentation", "modal");
  await expect(panel).not.toHaveAttribute("data-placement", /.*/);
});

test("[primitives.draggable.keyboard-step] an arrow key moves the box by a step of the gap scale, sm unless keyboardStep names another", async ({ page }) => {
  await openPlayground(page, "draggable", "Draggable");
  const handle = page.getByRole("button", { name: "패널 이동", exact: true });
  const position = page.getByTestId("position");
  await handle.focus();
  await page.keyboard.press("ArrowRight");
  await expect(position).toHaveText(`x: ${SHAPE_SOURCE.space.sm}, y: 0`);
  await chooseProp(page, "keyboardStep", "md");
  await handle.focus();
  await page.keyboard.press("ArrowDown");
  await expect(position).toHaveText(`x: ${SHAPE_SOURCE.space.sm}, y: ${SHAPE_SOURCE.space.md}`);
});

test("[primitives.composition.merge-props] hook composition keeps press and focus behavior on one node", async ({ page }) => {
  await page.goto("/playground/composition");
  const button = page.getByRole("button", { name: "Hook으로 조립한 버튼" });
  await button.click();
  await page.keyboard.press("Space");
  await expect(page.getByText("실행: 2", { exact: true })).toBeVisible();
  await expect(button).toHaveAttribute("data-focus-visible", "true");
});

for (const [opener, panelName, kind] of [["pickers-open", "Schedule", "Dialog"], ["modal-open", "Modal panel", "Floating modal"]] as const) {
  test(`[primitives.floating.nesting] a Select and a DatePicker list opened inside a ${kind} can be clicked and are not inert`, async ({ page }) => {
    await openHarness(page, "dialog");
    await page.getByTestId(opener).click();
    const panel = page.getByRole("dialog", { name: panelName });
    await expect(panel).toBeVisible();
    const prefix = kind === "Dialog" ? "Dialog" : "Panel";

    await panel.getByRole("combobox", { name: `${prefix} select` }).click();
    const list = page.getByRole("listbox");
    await expect(list).toBeVisible();
    const root = list.locator("xpath=ancestor::*[parent::body][1]");
    expect(await root.evaluate((element) => !!element.closest("[inert]") || element.getAttribute("aria-hidden") === "true")).toBe(false);
    await list.getByRole("option", { name: "Beta" }).click();
    await expect(panel.getByRole("combobox", { name: `${prefix} select` })).toContainText("Beta");
    await expect(panel).toBeVisible();

    const date = panel.getByRole("button", { name: `${prefix} date` });
    await date.click();
    const calendar = page.getByRole("dialog", { name: `${prefix} date` });
    await expect(calendar).toBeVisible();
    const calendarRoot = calendar.locator("xpath=ancestor::*[parent::body][1]");
    expect(await calendarRoot.evaluate((element) => !!element.closest("[inert]") || element.getAttribute("aria-hidden") === "true")).toBe(false);
    await calendar.getByRole("button", { name: /11월 3일|November 3,/ }).click();
    await expect(calendar).toBeHidden();
    await expect(date).toContainText(/2026\. 11\. 3\.|Nov 3, 2026/);
    await expect(panel).toBeVisible();
  });
}
