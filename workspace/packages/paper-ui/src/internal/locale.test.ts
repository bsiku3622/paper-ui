import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { directionOf, localeDirection } from "./direction";
import { MESSAGES, formatMessage, resolveMessages } from "./messages";
import { resolveLocale } from "./locale";

describe("resolveLocale", () => {
  it("[primitives.locale.resolution] takes the locale given, else the document's language, else English", () => {
    expect(resolveLocale("ko", "ja")).toBe("ko");
    expect(resolveLocale(undefined, "ja")).toBe("ja");
    expect(resolveLocale(undefined, "")).toBe("en");
    expect(resolveLocale("", "")).toBe("en");
  });

  it("[primitives.locale.resolution] reads an underscore as a dash and a tag Intl rejects as English", () => {
    expect(resolveLocale("ko_KR", "")).toBe("ko-KR");
    expect(resolveLocale(undefined, "ar_EG")).toBe("ar-EG");
    expect(resolveLocale("x-klingon", "ko")).toBe("en");
    expect(resolveLocale(undefined, "not a tag")).toBe("en");
  });
});

describe("resolveMessages", () => {
  it("[primitives.locale.messages] has the same keys in every catalog, in English and Korean", () => {
    expect(Object.keys(MESSAGES.ko).sort()).toEqual(Object.keys(MESSAGES.en).sort());
    expect(MESSAGES.en).toMatchObject({ clear: "Clear", showPassword: "Show password", loading: "Loading", close: "Close" });
    expect(MESSAGES.ko).toMatchObject({ clear: "지우기", showPassword: "비밀번호 보기", loading: "불러오는 중", close: "닫기" });
  });

  it("[primitives.locale.messages] is documented with exactly the keys the catalogs have, in Korean and English", () => {
    const docs = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..", "..", "docs");
    for (const path of ["primitives/README.md", "en/primitives/README.md"]) {
      const list = /`PaperMessages`\(([^)]*)\)|`PaperMessages` \(([^)]*)\)/.exec(readFileSync(join(docs, path), "utf8"));
      const keys = [...(list?.[1] ?? list?.[2] ?? "").matchAll(/`(\w+)`/g)].map(([, key]) => key);
      expect(keys.sort(), path).toEqual(Object.keys(MESSAGES.en).sort());
    }
  });

  it("[primitives.locale.messages] says every key in both catalogs, with the same {tokens} in both", () => {
    const tokens = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map(([, name]) => name).sort();
    for (const key of Object.keys(MESSAGES.en) as Array<keyof typeof MESSAGES.en>) {
      expect(MESSAGES.en[key], key).not.toBe("");
      expect(MESSAGES.ko[key], key).not.toBe("");
      expect(tokens(MESSAGES.ko[key]), key).toEqual(tokens(MESSAGES.en[key]));
    }
  });

  it("[primitives.locale.messages] fills {tokens} with formatMessage and leaves an unknown one alone", () => {
    expect(formatMessage(MESSAGES.en.pagerPage, { page: 3 })).toBe("Page 3");
    expect(formatMessage(MESSAGES.ko.avatarMore, { count: 4 })).toBe("외 4명");
    expect(formatMessage("{a} and {b}", { a: "x" })).toBe("x and {b}");
    expect(formatMessage("{constructor}", {})).toBe("{constructor}");
  });

  it("[primitives.locale.messages] matches the language subtag before the first dash or underscore, case apart", () => {
    for (const locale of ["ko", "ko-KR", "KO-kr", "ko_KR"]) expect(resolveMessages(locale), locale).toEqual(MESSAGES.ko);
    for (const locale of ["en", "en-GB", "fr", "zh-Hant", ""]) expect(resolveMessages(locale), locale).toEqual(MESSAGES.en);
  });

  it("[primitives.locale.messages] overrides key by key and ignores a key left undefined", () => {
    expect(resolveMessages("ko", { clear: "비우기", loading: undefined })).toEqual({ ...MESSAGES.ko, clear: "비우기" });
    const catalog = resolveMessages("en", { clear: "Reset" });
    expect(MESSAGES.en.clear).toBe("Clear");
    expect(catalog.clear).toBe("Reset");
  });
});

describe("localeDirection", () => {
  it("[primitives.locale.document] reads right-to-left languages as rtl and the rest as ltr", () => {
    for (const locale of ["ar", "ar-EG", "fa", "he", "ur", "ps", "sd", "ckb", "dv", "yi"]) expect(localeDirection(locale), locale).toBe("rtl");
    for (const locale of ["en", "ko", "ja", "fr-CA", "zh-Hant-TW"]) expect(localeDirection(locale), locale).toBe("ltr");
  });

  it("[primitives.locale.document] reads a tag the engine cannot parse by its first subtag", () => {
    expect(localeDirection("ar_EG")).toBe("rtl");
    expect(localeDirection("ko_KR")).toBe("ltr");
  });
});

describe("directionOf", () => {
  const tree = (dir?: string) => {
    const host = document.createElement("div");
    if (dir !== undefined) host.setAttribute("dir", dir);
    const child = document.createElement("span");
    host.append(child);
    document.body.append(host);
    return { host, child };
  };

  it("[primitives.roving-focus.direction] reads the nearest dir attribute, and left to right when there is none", () => {
    const rtl = tree("rtl");
    expect(directionOf(rtl.child)).toBe("rtl");
    const ltr = tree("ltr");
    expect(directionOf(ltr.child)).toBe("ltr");
    const none = tree();
    expect(directionOf(none.child)).toBe("ltr");
    for (const { host } of [rtl, ltr, none]) host.remove();
  });

  it("[primitives.roving-focus.direction] lets the nearest dir beat one further up, and reads the computed direction past an auto", () => {
    const outer = tree("rtl");
    outer.child.setAttribute("dir", "ltr");
    expect(directionOf(outer.child)).toBe("ltr");
    outer.child.setAttribute("dir", "auto");
    outer.child.style.direction = "rtl";
    expect(directionOf(outer.child)).toBe("rtl");
    outer.host.remove();
  });
});
