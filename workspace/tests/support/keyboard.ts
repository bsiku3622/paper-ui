import { expect, type Locator, type Page } from "@playwright/test";

// macOS WebKit gives plain Tab only to text fields and lists; Option+Tab reaches every focusable element,
// so the webkit project sends Alt+Tab on darwin.
export const tab = async (page: Page, { shift = false }: { shift?: boolean } = {}) => {
  const option = process.platform === "darwin" && page.context().browser()?.browserType().name() === "webkit";
  await page.keyboard.press(`${option ? "Alt+" : ""}${shift ? "Shift+" : ""}Tab`);
};

// Focus the element before the target, then press Tab, so the focus the target gets is the keyboard's.
export const reachByKeyboard = async (page: Page, target: Locator) => {
  await target.evaluate((element) => {
    const tabbable = [...document.querySelectorAll<HTMLElement>("button, a[href], input, textarea, select, [tabindex]")].filter((candidate) => !candidate.hasAttribute("disabled") && candidate.tabIndex >= 0);
    tabbable[tabbable.indexOf(element as HTMLElement) - 1]?.focus();
  });
  await tab(page);
  await expect(target).toBeFocused();
};
