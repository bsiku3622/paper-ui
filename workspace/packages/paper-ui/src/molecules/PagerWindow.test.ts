import { describe, expect, it } from "vitest";

import { pageWindow, type PagerItem } from "./PagerWindow";

const numbers = (items: PagerItem[]) => items.filter((item): item is number => item !== "gap");

describe("pageWindow", () => {
  it("[molecules.pager.window] has a constant length of 2 * siblings + 2 * boundary + 3 for every page of a long list", () => {
    for (let siblings = 0; siblings <= 3; siblings += 1) {
      for (let boundary = 1; boundary <= 3; boundary += 1) {
        const slots = 2 * siblings + 2 * boundary + 3;
        for (let pages = slots + 1; pages <= slots + 14; pages += 1) {
          for (let page = 1; page <= pages; page += 1) {
            expect(pageWindow(page, pages, siblings, boundary), `${page}/${pages} s${siblings} b${boundary}`).toHaveLength(slots);
          }
        }
      }
    }
  });

  it("[molecules.pager.window] shows every page when the list fits in the slots", () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(3, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageWindow(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(pageWindow(2, 5, 0, 1)).toEqual([1, 2, 3, 4, 5]);
  });

  it("[molecules.pager.window] always holds the current page, both ends, and rising numbers", () => {
    for (let siblings = 0; siblings <= 2; siblings += 1) {
      for (let boundary = 1; boundary <= 2; boundary += 1) {
        for (let pages = 1; pages <= 24; pages += 1) {
          for (let page = 1; page <= pages; page += 1) {
            const shown = numbers(pageWindow(page, pages, siblings, boundary));
            const label = `${page}/${pages} s${siblings} b${boundary}`;
            expect(shown, label).toContain(page);
            for (let n = 1; n <= Math.min(boundary, pages); n += 1) expect(shown, label).toContain(n);
            for (let n = Math.max(1, pages - boundary + 1); n <= pages; n += 1) expect(shown, label).toContain(n);
            for (let i = 1; i < shown.length; i += 1) expect(shown[i]!, label).toBeGreaterThan(shown[i - 1]!);
          }
        }
      }
    }
  });

  it("[molecules.pager.window] marks a gap only where at least two pages hide, and holds the siblings around the current page", () => {
    for (let pages = 8; pages <= 30; pages += 1) {
      for (let page = 1; page <= pages; page += 1) {
        const items = pageWindow(page, pages);
        items.forEach((item, index) => {
          if (item !== "gap") return;
          const before = items[index - 1] as number;
          const after = items[index + 1] as number;
          expect(after - before - 1, `${page}/${pages}`).toBeGreaterThanOrEqual(2);
        });
        const shown = numbers(items);
        for (const near of [page - 1, page, page + 1]) if (near >= 1 && near <= pages) expect(shown, `${page}/${pages}`).toContain(near);
      }
    }
  });

  it("[molecules.pager.window] reads the examples the docs give", () => {
    expect(pageWindow(1, 40)).toEqual([1, 2, 3, 4, 5, "gap", 40]);
    expect(pageWindow(20, 40)).toEqual([1, "gap", 19, 20, 21, "gap", 40]);
    expect(pageWindow(40, 40)).toEqual([1, "gap", 36, 37, 38, 39, 40]);
    expect(pageWindow(36, 40)).toEqual([1, "gap", 35, 36, 37, "gap", 40]);
    expect(pageWindow(4, 40)).toEqual([1, 2, 3, 4, 5, "gap", 40]);
    expect(pageWindow(5, 40)).toEqual([1, "gap", 4, 5, 6, "gap", 40]);
    expect(pageWindow(20, 40, 2, 2)).toEqual([1, 2, "gap", 18, 19, 20, 21, 22, "gap", 39, 40]);
  });

  it("[molecules.pager.window] clamps a page outside the list and an odd count", () => {
    expect(pageWindow(0, 40)).toEqual(pageWindow(1, 40));
    expect(pageWindow(99, 40)).toEqual(pageWindow(40, 40));
    expect(pageWindow(1, 0)).toEqual([1]);
  });
});
