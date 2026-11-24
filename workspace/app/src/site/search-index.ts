import { DOCS } from "virtual:paper-docs";

import { GROUPS, ROLE_NOTES, roleAnchor, rolesOf } from "../playground/foundations/color-roles";
import { REGISTRY } from "../playground/registry";
import { docPath } from "../docs/links";
import type { Bilingual, SiteLocale } from "./locale";
import { DOC_GROUPS, PLAYGROUND_NAV } from "./site-map";

export const SEARCH_KINDS = ["playground", "docs", "role"] as const;
export type SearchKind = (typeof SEARCH_KINDS)[number];

export type SearchEntry = {
  kind: SearchKind;
  title: Bilingual;
  subtitle?: Bilingual;
  to: string;
  haystack: string;
  tags: readonly string[];
};

export const ALIASES: Readonly<Record<string, readonly string[]>> = {
  modal: ["Dialog"],
  popup: ["Dialog", "Floating"],
  모달: ["Dialog"],
  팝업: ["Dialog", "Floating"],
  upload: ["FileTrigger", "FileDrop"],
  업로드: ["FileTrigger", "FileDrop"],
  tabs: ["Tabs", "SegmentControl"],
  tab: ["Tabs", "SegmentControl"],
  탭: ["Tabs", "SegmentControl"],
  toast: ["Toast"],
  토스트: ["Toast"],
  snackbar: ["Toast"],
  notice: ["Notice"],
  alert: ["Notice"],
  알림: ["Notice"],
  empty: ["EmptyState"],
  "빈 상태": ["EmptyState"],
  stat: ["Stat"],
  통계: ["Stat"],
  지표: ["Stat"],
  pager: ["Pager"],
  pagination: ["Pager"],
  페이지: ["Pager"],
  avatar: ["Avatar"],
  아바타: ["Avatar"],
  confirm: ["ConfirmDialog"],
  확인: ["ConfirmDialog"],
  setting: ["SettingRow"],
  설정: ["SettingRow"],
  "description list": ["DescriptionList"],
  dl: ["DescriptionList"],
  toolbar: ["Toolbar"],
  "도구 막대": ["Toolbar"],
  toggle: ["Switch"],
  토글: ["Switch"],
  스위치: ["Switch"],
  dropdown: ["Select"],
  combobox: ["Select"],
  드롭다운: ["Select"],
  input: ["Field", "Textarea"],
  textbox: ["Field"],
  입력: ["Field", "Textarea"],
  datepicker: ["DatePicker", "DateRangePicker"],
  달력: ["Calendar", "DatePicker"],
  날짜: ["DatePicker", "Calendar"],
  loading: ["Spinner", "Progress"],
  로딩: ["Spinner", "Progress"],
  스피너: ["Spinner"],
  진행: ["Progress"],
  card: ["Surface", "Panel"],
  카드: ["Surface", "Panel"],
  tooltip: ["Floating"],
  popover: ["Floating"],
  툴팁: ["Floating"],
  drag: ["Draggable", "Droppable"],
  드래그: ["Draggable", "Droppable"],
  nav: ["Sidebar"],
  navigation: ["Sidebar"],
  사이드바: ["Sidebar"],
  tag: ["Badge"],
  chip: ["Badge"],
  태그: ["Badge"],
  버튼: ["Button", "IconButton"],
  링크: ["Link"],
  slider: ["Slider"],
  range: ["Slider", "RangeCalendar"],
  슬라이더: ["Slider"],
  flex: ["Stack", "Inline"],
  레이아웃: ["Stack", "Inline", "Grid"],
  표: ["Table"],
  dark: ["Theme"],
  다크: ["Theme"],
  테마: ["Theme"],
  colour: ["Color"],
  palette: ["Color"],
  팔레트: ["Color"],
  색: ["Color"],
  font: ["Typography"],
  글꼴: ["Typography"],
  radius: ["Shape"],
  corner: ["Shape"],
  spacing: ["Layout"],
  간격: ["Layout"],
  animation: ["Motion"],
  transition: ["Motion"],
  trap: ["FocusScope"],
  체크: ["Checkbox"],
  라디오: ["Radio"],
};

const lower = (text: string) => text.trim().toLowerCase();

const tagsOf = (name: string): string[] => Object.entries(ALIASES).flatMap(([key, targets]) => (targets.includes(name) ? [key] : []));

const playgroundEntries = (): SearchEntry[] =>
  PLAYGROUND_NAV.flatMap((group) =>
    group.sections.flatMap((section) =>
      section.items.map((item): SearchEntry => {
        const blurb = REGISTRY.find((entry) => entry.slug === item.slug)?.blurb;
        const where = section.label && group.id === "primitives" ? `${group.label} / ${section.label}` : group.label;
        return {
          kind: "playground",
          title: { ko: item.name, en: item.name },
          subtitle: { ko: where, en: where },
          to: `/playground/${item.slug}`,
          haystack: lower([item.name, item.slug, blurb?.ko ?? "", blurb?.en ?? ""].join(" ")),
          tags: tagsOf(item.name),
        };
      }),
    ),
  );

const docEntries = (): SearchEntry[] =>
  DOC_GROUPS.flatMap((group) =>
    DOCS.filter((doc) => doc.group === group.id).map((doc): SearchEntry => {
      const en = doc.titleEn ?? doc.title;
      const where = group.id === "" ? { ko: "문서", en: "Docs" } : { ko: group.ko, en: group.label };
      return {
        kind: "docs",
        title: { ko: doc.title, en },
        subtitle: where,
        to: docPath(doc.slug),
        haystack: lower(`${doc.title} ${en} ${doc.slug}`),
        tags: [],
      };
    }),
  );

const roleEntries = (): SearchEntry[] =>
  GROUPS.flatMap((group) =>
    rolesOf(group.branches).map((role): SearchEntry => ({
      kind: "role",
      title: { ko: role, en: role },
      subtitle: { ko: `Color / ${group.title}`, en: `Color / ${group.title}` },
      to: `/playground/foundations/color#${roleAnchor(role)}`,
      haystack: lower(`${role} ${ROLE_NOTES[role].ko} ${ROLE_NOTES[role].en}`),
      tags: [],
    })),
  );

export const buildIndex = (): SearchEntry[] => [...playgroundEntries(), ...docEntries(), ...roleEntries()];

const isWordStart = (text: string, at: number) => at === 0 || !/[\p{L}\p{N}]/u.test(text[at - 1]!);

const wordStartAt = (text: string, query: string): number => {
  for (let at = text.indexOf(query); at >= 0; at = text.indexOf(query, at + 1)) if (isWordStart(text, at)) return at;
  return -1;
};

const subsequence = (text: string, query: string): number[] | undefined => {
  const hits: number[] = [];
  let from = 0;
  for (const char of query) {
    const at = text.indexOf(char, from);
    if (at < 0) return undefined;
    hits.push(at);
    from = at + 1;
  }
  return hits;
};

const rangesOf = (hits: readonly number[]): [number, number][] => {
  const ranges: [number, number][] = [];
  for (const at of hits) {
    const last = ranges.at(-1);
    if (last && last[1] === at) last[1] = at + 1;
    else ranges.push([at, at + 1]);
  }
  return ranges;
};

const SUBSEQUENCE_SLACK = 3;

const closeSubsequence = (text: string, query: string): boolean => {
  const hits = subsequence(text, query);
  return hits !== undefined && hits.at(-1)! - hits[0]! < query.length + SUBSEQUENCE_SLACK;
};

const tokensOf = (query: string) => lower(query).split(/\s+/).filter(Boolean);

export const matchRanges = (text: string, query: string): [number, number][] => {
  const subject = text.toLowerCase();
  const ranges: [number, number][] = [];
  for (const token of tokensOf(query)) {
    const word = wordStartAt(subject, token);
    const at = word >= 0 ? word : subject.indexOf(token);
    if (at >= 0) ranges.push([at, at + token.length]);
    else {
      const hits = subsequence(subject, token);
      if (hits) ranges.push(...rangesOf(hits));
    }
  }
  return ranges.sort((a, b) => a[0] - b[0]).reduce<[number, number][]>((merged, range) => {
    const last = merged.at(-1);
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push([...range]);
    return merged;
  }, []);
};

const rank = (entry: SearchEntry, query: string, locale: SiteLocale): number | undefined => {
  const q = lower(query);
  const names = [entry.title[locale], entry.title[locale === "ko" ? "en" : "ko"]].map(lower);
  if (names.includes(q)) return 0;
  if (entry.tags.includes(q)) return 1;
  if (names.some((name) => name.startsWith(q))) return 2;
  if (names.some((name) => wordStartAt(name, q) >= 0)) return 3;
  if (entry.tags.some((tag) => tag.startsWith(q))) return 4;
  if (names.some((name) => name.includes(q))) return 5;
  if (q.length > 1 && names.some((name) => closeSubsequence(name, q))) return 6;
  const tokens = tokensOf(query);
  if (tokens.every((token) => wordStartAt(entry.haystack, token) >= 0)) return 7;
  if (tokens.every((token) => entry.haystack.includes(token))) return 8;
  return undefined;
};

export const search = (index: readonly SearchEntry[], query: string, locale: SiteLocale): SearchEntry[] => {
  if (lower(query) === "") return [];
  return index
    .flatMap((entry, order) => {
      const score = rank(entry, query, locale);
      return score === undefined ? [] : [{ entry, score, order }];
    })
    .sort((a, b) => a.score - b.score || SEARCH_KINDS.indexOf(a.entry.kind) - SEARCH_KINDS.indexOf(b.entry.kind) || a.entry.title[locale].length - b.entry.title[locale].length || a.order - b.order)
    .map(({ entry }) => entry);
};
