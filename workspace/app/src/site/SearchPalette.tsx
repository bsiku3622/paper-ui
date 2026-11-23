import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { Button, Dialog, Field, Stack, Text, VisuallyHidden } from "@studio-baeks/paper-ui";

import { SearchIcon } from "../compositions/icons";
import { useSiteLocale, useWords, type SiteLocale } from "./locale";
import type { SearchEntry, SearchKind } from "./search-index";
import * as s from "./search.css";

const WORDS = {
  ko: {
    label: "검색",
    placeholder: "이름, 별칭, 문서 제목",
    recent: "최근",
    groups: { playground: "Playground", docs: "문서", role: "Foundations 역할" },
    empty: "맞는 항목이 없습니다.",
    hint: "컴포넌트 이름이나 별칭, 문서 제목, 토큰 역할을 입력하세요.",
    loading: "불러오는 중…",
    count: (n: number) => `결과 ${n}개`,
  },
  en: {
    label: "Search",
    placeholder: "Name, alias or doc title",
    recent: "Recent",
    groups: { playground: "Playground", docs: "Docs", role: "Foundations roles" },
    empty: "Nothing matches.",
    hint: "Type a component name or alias, a doc title or a token role.",
    loading: "Loading…",
    count: (n: number) => `${n} results`,
  },
} as const;

type Index = typeof import("./search-index");
let loading: Promise<Index> | undefined;
const loadIndex = () => (loading ??= import("./search-index"));

const RECENT_KEY = "paper-site:search-recent";
const RECENT_MAX = 5;
const PER_GROUP = 8;

const readRecent = (): string[] => {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((to): to is string => typeof to === "string").slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
};
const writeRecent = (to: string) => {
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify([to, ...readRecent().filter((item) => item !== to)].slice(0, RECENT_MAX)));
  } catch { /* Storage can be unavailable; the list just stays empty. */ }
};

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

export const useSearchShortcut = (enabled: boolean, open: boolean, onOpenChange: (open: boolean) => void) => {
  useEffect(() => {
    if (!enabled) return;
    const listen = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey) return;
      if ((event.metaKey || event.ctrlKey) && !event.shiftKey && (event.code === "KeyK" || event.key.toLowerCase() === "k")) {
        event.preventDefault();
        onOpenChange(!open);
      } else if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.shiftKey && !open && !isEditable(event.target)) {
        event.preventDefault();
        onOpenChange(true);
      }
    };
    document.addEventListener("keydown", listen);
    return () => document.removeEventListener("keydown", listen);
  }, [enabled, open, onOpenChange]);
};

const scrollToAnchor = (hash: string) => {
  let frames = 0;
  const seek = () => {
    const target = hash ? document.getElementById(hash) : null;
    if (target) target.scrollIntoView({ block: "center" });
    else if (hash && frames++ < 60) requestAnimationFrame(seek);
  };
  seek();
};

const Highlight = ({ text, ranges }: { text: string; ranges: readonly [number, number][] }) => {
  const parts: { text: string; match: boolean }[] = [];
  let from = 0;
  for (const [start, end] of ranges) {
    if (start > from) parts.push({ text: text.slice(from, start), match: false });
    parts.push({ text: text.slice(start, end), match: true });
    from = end;
  }
  if (from < text.length) parts.push({ text: text.slice(from), match: false });
  return (
    <Text as="span" ink="inherit" strong={false} truncate className={s.rowTitle}>
      {parts.map((part, at) => (part.match ? <Text as="span" key={at} ink="inherit" strong>{part.text}</Text> : part.text))}
    </Text>
  );
};

type Section = { id: string; label: string; entries: SearchEntry[] };

const sectionsOf = (index: Index, entries: readonly SearchEntry[], query: string, locale: SiteLocale, words: (typeof WORDS)[SiteLocale], recent: readonly string[]): Section[] => {
  if (query.trim() === "") {
    const picked = recent.flatMap((to) => entries.filter((entry) => entry.to === to));
    return picked.length > 0 ? [{ id: "recent", label: words.recent, entries: picked }] : [];
  }
  const found = index.search(entries, query, locale);
  const order = [...new Set(found.map((entry) => entry.kind))];
  return order.map((kind: SearchKind) => ({ id: kind, label: words.groups[kind], entries: found.filter((entry) => entry.kind === kind).slice(0, PER_GROUP) }));
};

export const SearchPalette = ({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) => {
  const { locale } = useSiteLocale();
  const words = useWords(WORDS);
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const base = useId();
  const [index, setIndex] = useState<Index>();
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setAt(0);
    setRecent(readRecent());
    let live = true;
    void loadIndex().then((module) => { if (live) setIndex(module); });
    return () => { live = false; };
  }, [open]);

  const entries = useMemo(() => index?.buildIndex() ?? [], [index]);
  const sections = useMemo(() => (index ? sectionsOf(index, entries, query, locale, words, recent) : []), [index, entries, query, locale, words, recent]);
  const flat = useMemo(() => sections.flatMap((section) => section.entries), [sections]);
  const active = Math.min(at, flat.length - 1);
  const optionId = (entry: SearchEntry) => `${base}-${flat.indexOf(entry)}`;

  const arrived = useRef(pathname + hash);
  useEffect(() => {
    if (arrived.current !== pathname + hash) onOpenChange(false);
    arrived.current = pathname + hash;
  }, [pathname, hash, onOpenChange]);

  useEffect(() => {
    if (open && active >= 0) list.current?.querySelector(`[id="${base}-${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, base]);

  const go = useCallback((entry: SearchEntry) => {
    writeRecent(entry.to);
    onOpenChange(false);
    navigate(entry.to);
    scrollToAnchor(entry.to.split("#")[1] ?? "");
  }, [navigate, onOpenChange]);

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || flat.length === 0) return;
    const to = { ArrowDown: Math.min(active + 1, flat.length - 1), ArrowUp: Math.max(active - 1, 0), Home: 0, End: flat.length - 1 }[event.key];
    if (to !== undefined) {
      event.preventDefault();
      setAt(to);
    } else if (event.key === "Enter" && flat[active]) {
      event.preventDefault();
      go(flat[active]);
    }
  };

  const onPick = (event: MouseEvent<HTMLElement>) => {
    const row = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-index]") : null;
    const entry = flat[Number(row?.dataset.index)];
    if (entry) go(entry);
  };

  const listId = `${base}-list`;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content size="md" initialFocusRef={field} title={<VisuallyHidden>{words.label}</VisuallyHidden>} data-testid="search-palette">
        <Stack gap="md">
          <Field
            role="combobox"
            aria-label={`${WORDS.ko.label} / ${WORDS.en.label}`}
            aria-expanded={flat.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? `${base}-${active}` : undefined}
            autoComplete="off"
            ref={field}
            placeholder={words.placeholder}
            leading={<SearchIcon aria-hidden />}
            value={query}
            onChange={(event) => { setQuery(event.target.value); setAt(0); }}
            onKeyDown={onKeyDown}
          />
          <Stack gap="sm" ref={list} id={listId} role="listbox" aria-label={words.label} className={s.list} onMouseDown={(event) => event.preventDefault()} onClickCapture={onPick}>
            {sections.map((section) => (
              <Stack key={section.id} role="group" aria-labelledby={`${base}-${section.id}`} gap="xs">
                <Text id={`${base}-${section.id}`} as="span" variant="label" ink="secondary" className={s.groupLabel}>{section.label}</Text>
                {section.entries.map((entry) => {
                  const current = flat.indexOf(entry) === active;
                  return (
                    <Button
                      as="div"
                      key={entry.to}
                      id={optionId(entry)}
                      role="option"
                      aria-selected={current}
                      tabIndex={-1}
                      size="sm"
                      shape="rounded"
                      variant={current ? "framed" : "ghost"}
                      fullWidth
                      justify="start"
                      gap="sm"
                      onPointerMove={() => setAt(flat.indexOf(entry))}
                      data-index={flat.indexOf(entry)}
                      data-testid="search-option"
                    >
                      <Highlight text={entry.title[locale]} ranges={index?.matchRanges(entry.title[locale], query) ?? []} />
                      {entry.subtitle ? <Text as="span" variant="caption" ink="secondary" truncate className={s.rowWhere}>{entry.subtitle[locale]}</Text> : null}
                    </Button>
                  );
                })}
              </Stack>
            ))}
            {!index ? <Text variant="body" ink="secondary" className={s.groupLabel}>{words.loading}</Text> : null}
            {index && sections.length === 0 ? <Text variant="body" ink="secondary" className={s.groupLabel}>{query.trim() === "" ? words.hint : words.empty}</Text> : null}
          </Stack>
          <VisuallyHidden role="status">{index && query.trim() !== "" ? words.count(flat.length) : ""}</VisuallyHidden>
        </Stack>
      </Dialog.Content>
    </Dialog>
  );
};
