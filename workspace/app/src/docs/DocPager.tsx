import { Link as RouterLink } from "react-router-dom";

import { Button, Inline, Stack, Text } from "@studio-baeks/paper-ui";

import { useSiteLocale, useWords, type SiteLocale } from "../site/locale";
import { DOC_GROUPS, type DocEntry } from "../site/site-map";
import { docPath } from "./links";

export const neighboursOf = (docs: readonly DocEntry[], slug: string): { previous?: DocEntry; next?: DocEntry } => {
  const index = docs.findIndex((doc) => doc.slug === slug);
  if (index === -1) return {};
  return { previous: docs[index - 1], next: docs[index + 1] };
};

const WORDS = {
  ko: { label: "이전 · 다음 문서", previous: "이전", next: "다음", group: "문서" },
  en: { label: "Previous and next page", previous: "Previous", next: "Next", group: "Documentation" },
} as const;

const groupName = (doc: DocEntry, locale: SiteLocale, fallback: string) => {
  const group = DOC_GROUPS.find((one) => one.id === doc.group);
  return (locale === "ko" ? group?.ko : group?.label) || fallback;
};

export const DocPager = ({ docs, slug }: { docs: readonly DocEntry[]; slug: string }) => {
  const words = useWords(WORDS);
  const { locale } = useSiteLocale();
  const { previous, next } = neighboursOf(docs, slug);
  if (!previous && !next) return null;
  const link = (doc: DocEntry, direction: "previous" | "next") => (
    <Button as={RouterLink} to={docPath(doc.slug)} variant="ghost" shape="rounded" size="lg" data-testid={`docs-pager-${direction}`}>
      <Stack gap="xs" align={direction === "previous" ? "start" : "end"}>
        <Text variant="caption" ink="secondary">{words[direction]} · {groupName(doc, locale, words.group)}</Text>
        <span>{locale === "en" ? (doc.titleEn ?? doc.title) : doc.title}</span>
      </Stack>
    </Button>
  );
  return (
    <Inline as="nav" aria-label={words.label} justify={previous ? "between" : "end"} gap="md" wrap>
      {previous ? link(previous, "previous") : null}
      {next ? link(next, "next") : null}
    </Inline>
  );
};
