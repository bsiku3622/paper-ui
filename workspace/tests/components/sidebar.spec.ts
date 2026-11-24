import { expect, test } from "@playwright/test";

import { COLOR_VALUES_BY_MODE } from "../../packages/paper-ui/src/tokens/colors";
import { SHAPE_SOURCE } from "../../packages/paper-ui/src/tokens/shape";
import { harness, openHarness } from "../support/harness";

const BAR = 56;

test.describe("a wide screen", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("[components.sidebar.rail] sticks below the bar with the rest of the height, one line on its end edge and the scrollbar inside it", async ({ page }) => {
    await openHarness(page, "sidebar");
    const nav = page.getByTestId("sidebar");
    const before = (await nav.boundingBox())!;
    expect(before.y).toBe(BAR);
    expect(before.width).toBe(240);
    expect(before.height).toBe(900 - BAR);
    await page.evaluate(() => window.scrollTo(0, 400));
    await expect.poll(async () => (await nav.boundingBox())!.y).toBe(BAR);
    const read = await nav.evaluate((element) => {
      const style = getComputedStyle(element);
      return { position: style.position, edge: style.borderInlineEndWidth, color: style.borderInlineEndColor, start: style.borderInlineStartWidth, overflow: style.overflowY, inert: element.hasAttribute("inert") };
    });
    expect(read).toMatchObject({ position: "sticky", edge: "1px", start: "0px", overflow: "auto", inert: false });
    expect(read.color).toBe(await page.evaluate((hex) => { const probe = document.createElement("i"); probe.style.color = hex; document.body.append(probe); const resolved = getComputedStyle(probe).color; probe.remove(); return resolved; }, COLOR_VALUES_BY_MODE.light.border.base));
  });

  test("[components.sidebar.rail] keeps the footer at the bottom of the rail", async ({ page }) => {
    await openHarness(page, "sidebar");
    const nav = (await page.getByTestId("sidebar").boundingBox())!;
    const last = (await page.getByTestId("sidebar-last").boundingBox())!;
    expect(nav.y + nav.height - (last.y + last.height)).toBeLessThan(24);
    await expect(page.getByTestId("sidebar-menu")).toHaveAttribute("aria-expanded", "false");
  });

  test("[components.sidebar.footer] scrolls with the list when the rail overflows instead of staying pinned", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 260 });
    await openHarness(page, "sidebar");
    const nav = page.getByTestId("sidebar");
    const last = page.getByTestId("sidebar-last");
    expect(await nav.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
    const before = (await last.boundingBox())!.y;
    await nav.evaluate((element) => { element.scrollTop = element.scrollHeight; });
    expect((await last.boundingBox())!.y).toBeLessThan(before);
  });
});

test.describe("a wide screen with a long group title", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("[components.sidebar.rail] cuts a group title that does not fold to one line with an ellipsis, the height of an xs control", async ({ page }) => {
    await page.goto(harness("sidebar", { title: "long" }));
    const title = page.getByTestId("sidebar-long").locator("span").first();
    await expect(title).toBeVisible();
    const read = await title.evaluate((element) => ({
      height: element.getBoundingClientRect().height,
      overflow: getComputedStyle(element).textOverflow,
      clipped: element.scrollWidth > element.clientWidth,
      width: element.getBoundingClientRect().width,
    }));
    expect(read.height).toBe(SHAPE_SOURCE.control.height.xs);
    expect(read.overflow).toBe("ellipsis");
    expect(read.clipped).toBe(true);
    expect(read.width).toBeLessThanOrEqual(240);
  });
});

test.describe("a wide screen with an xl rail", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("[components.sidebar.rail] takes the width the width prop names", async ({ page }) => {
    await page.goto(harness("sidebar", { width: "xl" }));
    await expect.poll(async () => (await page.getByTestId("sidebar").boundingBox())?.width).toBe(SHAPE_SOURCE.dimension.width.xl);
  });
});

test.describe("a screen just below md", () => {
  test.use({ viewport: { width: 600, height: 900 } });

  test("[components.sidebar.drawer] grows the drawer to the xl width and no further, leaving the rest to the scrim", async ({ page }) => {
    await openHarness(page, "sidebar");
    const nav = page.getByTestId("sidebar");
    await page.getByTestId("sidebar-menu").click();
    await expect.poll(async () => (await nav.boundingBox())!.x).toBe(0);
    expect((await nav.boundingBox())!.width).toBe(SHAPE_SOURCE.dimension.width.xl);
  });
});

test.describe("a narrow screen", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("[components.sidebar.drawer] waits off screen and inert, then stands in place under the bar with the scrim around it", async ({ page }) => {
    await openHarness(page, "sidebar");
    const nav = page.getByTestId("sidebar");
    const closed = (await nav.boundingBox())!;
    expect(closed.x + closed.width).toBeLessThanOrEqual(0);
    await expect(nav).toHaveAttribute("inert", "");

    await page.getByTestId("sidebar-menu").click();
    await expect(nav).not.toHaveAttribute("inert", "");
    await expect.poll(async () => (await nav.boundingBox())!.x).toBe(0);
    const open = (await nav.boundingBox())!;
    expect(open.y).toBe(BAR);
    expect(open.height).toBe(844 - BAR);
    expect(open.width).toBe(390 - SHAPE_SOURCE.space["3xl"]);
    expect(await nav.evaluate((element) => getComputedStyle(element).position)).toBe("fixed");

    const scrim = await page.evaluate(() => {
      const element = document.elementFromPoint(380, 400)!;
      const style = getComputedStyle(element);
      return { tag: element.tagName, top: element.getBoundingClientRect().top, background: style.backgroundColor, position: style.position };
    });
    expect(scrim).toMatchObject({ tag: "DIV", top: BAR, position: "fixed" });
    expect(scrim.background).not.toBe("rgba(0, 0, 0, 0)");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");
  });

  test("[components.sidebar.drawer] hides a closed drawer from focus with its style, shows it at once on opening and keeps it visible while it slides out", async ({ page }) => {
    await openHarness(page, "sidebar");
    const nav = page.getByTestId("sidebar");
    const visibility = () => nav.evaluate((element) => getComputedStyle(element).visibility);
    expect(await visibility()).toBe("hidden");
    await page.getByTestId("sidebar-menu").click();
    expect(await visibility()).toBe("visible");
    await expect.poll(async () => (await nav.boundingBox())!.x).toBe(0);
    const sliding = await nav.evaluate((element) => {
      document.querySelector<HTMLElement>("[data-testid=sidebar-menu]")!.click();
      return new Promise<string>((resolve) => requestAnimationFrame(() => resolve(getComputedStyle(element).visibility)));
    });
    expect(sliding).toBe("visible");
    await expect.poll(visibility).toBe("hidden");
  });

  test("[components.sidebar.dismiss] closes on the scrim, on Escape and on an item, and gives focus back to the menu button", async ({ page }) => {
    await openHarness(page, "sidebar");
    const nav = page.getByTestId("sidebar");
    const menu = page.getByTestId("sidebar-menu");
    for (const close of [() => page.mouse.click(380, 400), () => page.keyboard.press("Escape"), () => page.getByTestId("sidebar-first").click()]) {
      await menu.click();
      await expect(nav).not.toHaveAttribute("inert", "");
      await close();
      await expect(nav).toHaveAttribute("inert", "");
      await expect(menu).toHaveAttribute("aria-expanded", "false");
    }
    await menu.focus();
    await page.keyboard.press("Enter");
    await expect(nav).not.toHaveAttribute("inert", "");
    expect(await nav.evaluate((element) => element.contains(document.activeElement))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
  });

  test("[components.sidebar.drawer] draws a Select list opened in the drawer above the drawer, and keeps it reachable", async ({ page }) => {
    await openHarness(page, "sidebar");
    await page.getByTestId("sidebar-menu").click();
    await page.getByTestId("sidebar-select").click();
    const list = page.getByRole("listbox");
    await expect(list).toBeVisible();
    const box = (await list.boundingBox())!;
    const top = await page.evaluate(({ x, y }) => {
      const element = document.elementFromPoint(x, y);
      return element !== null && element.closest("[role=listbox]") !== null;
    }, { x: box.x + box.width / 2, y: box.y + box.height / 2 });
    expect(top).toBe(true);
    await page.getByRole("option", { name: "Voron" }).click();
    await expect(page.getByTestId("sidebar")).not.toHaveAttribute("inert", "");
  });

  test("[components.sidebar.drawer] keeps Tab inside the open drawer and widens into the rail without moving focus", async ({ page }) => {
    await openHarness(page, "sidebar");
    const nav = page.getByTestId("sidebar");
    await page.getByTestId("sidebar-menu").click();
    await page.getByTestId("sidebar-last").focus();
    await page.keyboard.press("Tab");
    expect(await nav.evaluate((element) => element.contains(document.activeElement))).toBe(true);
    await page.getByTestId("sidebar-last").focus();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(nav).toHaveCSS("position", "sticky");
    await expect(page.getByTestId("sidebar-last")).toBeFocused();
  });

  test("[components.sidebar.drawer-inert] makes the page behind the open drawer inert, so neither Tab nor a press reaches it, and gives it back on Escape", async ({ page }) => {
    await openHarness(page, "sidebar");
    const nav = page.getByTestId("sidebar");
    const menu = page.getByTestId("sidebar-menu");
    const pageButton = page.getByTestId("sidebar-page-button");
    await menu.click();
    await expect.poll(async () => (await nav.boundingBox())!.x).toBe(0);
    const inertOf = (id: string) => page.getByTestId(id).evaluate((element) => element.closest("[inert]") !== null);
    expect(await inertOf("sidebar-page-button")).toBe(true);
    expect(await inertOf("sidebar-menu")).toBe(true);
    expect(await inertOf("sidebar-first")).toBe(false);
    await expect(nav).not.toHaveAttribute("aria-modal");
    for (let press = 0; press < 12; press += 1) {
      await page.keyboard.press("Tab");
      expect(await nav.evaluate((element) => element.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(nav).toHaveAttribute("inert", "");
    expect(await inertOf("sidebar-page-button")).toBe(false);
    await expect(menu).toBeFocused();
    await pageButton.focus();
    await expect(pageButton).toBeFocused();
  });

  test("[components.sidebar.drawer-inert] keeps a dialog opened inside the drawer reachable, and the page stays inert behind it", async ({ page }) => {
    await openHarness(page, "sidebar");
    await page.getByTestId("sidebar-menu").click();
    await page.getByTestId("sidebar-dialog-open").click();
    const done = page.getByTestId("sidebar-dialog-done");
    await expect(done).toBeVisible();
    expect(await done.evaluate((element) => element.closest("[inert]") !== null)).toBe(false);
    await done.click();
    await expect(page.getByTestId("sidebar-dialog")).toHaveCount(0);
    await expect(page.getByTestId("sidebar")).not.toHaveAttribute("inert", "");
    expect(await page.getByTestId("sidebar-page-button").evaluate((element) => element.closest("[inert]") !== null)).toBe(true);
  });

  test("[components.sidebar.scrim] fades in when the drawer opens and stays, pressing nothing, while it fades out", async ({ page }) => {
    await openHarness(page, "sidebar");
    const menu = page.getByTestId("sidebar-menu");
    const scrim = page.locator("[data-presence]");
    await expect(scrim).toHaveCount(0);
    const opening = await page.evaluate(() => {
      document.querySelector<HTMLElement>("[data-testid=sidebar-menu]")!.click();
      return new Promise<{ presence: string | null; animated: boolean }>((resolve) => requestAnimationFrame(() => {
        const element = document.querySelector<HTMLElement>("[aria-hidden][data-presence], [data-presence]")!;
        resolve({ presence: element.getAttribute("data-presence"), animated: element.getAnimations().length > 0 });
      }));
    });
    expect(opening).toEqual({ presence: "entering", animated: true });
    await expect(scrim).toHaveCount(0);
    await page.locator("[aria-hidden=true][data-react-aria-pressable]").waitFor();
    const closing = await page.evaluate(() => {
      document.querySelector<HTMLElement>("[data-testid=sidebar-menu]")!.click();
      return new Promise<{ presence: string | null; events: string; here: boolean }>((resolve) => requestAnimationFrame(() => {
        const element = document.querySelector<HTMLElement>("[data-react-aria-pressable][aria-hidden]");
        resolve({ presence: element?.getAttribute("data-presence") ?? null, events: element === null ? "" : getComputedStyle(element).pointerEvents, here: element !== null });
      }));
    });
    expect(closing).toEqual({ presence: "exiting", events: "none", here: true });
    await expect(page.locator("[data-react-aria-pressable][aria-hidden]")).toHaveCount(0);
    await expect(menu).toHaveAttribute("aria-expanded", "false");
  });

  test("[components.sidebar.scrim] appears and disappears at once under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openHarness(page, "sidebar");
    await page.getByTestId("sidebar-menu").click();
    await page.locator("[data-react-aria-pressable][aria-hidden]").waitFor();
    await page.mouse.click(380, 400);
    await expect(page.locator("[data-react-aria-pressable][aria-hidden]")).toHaveCount(0, { timeout: 500 });
  });
});
