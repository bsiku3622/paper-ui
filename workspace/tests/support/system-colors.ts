import type { Page } from "@playwright/test";

import { paintedAt } from "./pixels";

export const system = (page: Page, name: string) =>
  page.evaluate((name) => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = name;
    document.body.append(probe);
    const resolved = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return resolved;
  }, name);

export const systems = async <Name extends string>(page: Page, ...names: Name[]) =>
  Object.fromEntries(await Promise.all(names.map(async (name) => [name, await system(page, name)]))) as Record<Name, string>;

// Forced colours paint a system colour with some alpha over the canvas, so a painted bar is compared with a swatch of the same colour as it lands.
export const swatch = async (page: Page, name: string) => {
  await page.evaluate((name) => {
    const probe = document.createElement("div");
    probe.id = `swatch-${name}`;
    Object.assign(probe.style, { width: "40px", height: "8px", backgroundColor: name });
    document.body.append(probe);
  }, name);
  return (await paintedAt(page, page.locator(`#swatch-${name}`), [0.5]))[0]!;
};
