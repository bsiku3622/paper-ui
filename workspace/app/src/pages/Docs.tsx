import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { DOCS } from "virtual:paper-docs";

import { Button, Notice, Stack, Text } from "@studio-baeks/paper-ui";

import { Contents } from "../docs/Contents";
import { DocPager } from "../docs/DocPager";
import { loadDocBody } from "../docs/content";
import { safeDecode } from "../docs/links";
import { Prose } from "../docs/Prose";
import { useSiteLocale, useWords } from "../site/locale";
import { NotFound } from "../site/NotFound";
import { PageHeader } from "../site/PageHeader";
import { DOC_GROUPS } from "../site/site-map";

const WORDS = {
  ko: { loading: "불러오는 중…", failed: "문서를 불러오지 못했습니다.", retry: "다시 시도", group: "문서", note: null, missing: null },
  en: {
    loading: "Loading…",
    failed: "This page could not be loaded.",
    retry: "Try again",
    group: "Documentation",
    note: "This page is translated from the Korean original. Where the two differ, the Korean text is the source of truth.",
    missing: "This page has no English translation yet, so it is shown in the Korean original.",
  },
} as const;

export const Docs = () => {
  const { pathname, hash } = useLocation();
  const { locale } = useSiteLocale();
  const words = useWords(WORDS);
  const [loaded, setLoaded] = useState<{ key: string; file: string; text: string; translated: boolean } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const slug = pathname.replace(/^\/docs\/?/, "").replace(/\/$/, "");
  const activeDoc = DOCS.find((doc) => doc.slug === slug);
  const activeFile = activeDoc?.file;
  const key = `${locale}:${activeFile}`;
  const current = loaded && (loaded.key === key || loaded.file === activeFile) ? loaded : null;

  useEffect(() => {
    if (!activeFile) return;
    let cancelled = false;
    setFailed(null);
    loadDocBody(activeFile, locale).then(({ body, translated }) => {
      if (!cancelled) setLoaded({ key: `${locale}:${activeFile}`, file: activeFile, text: body, translated });
    }, () => {
      if (!cancelled) setFailed(`${locale}:${activeFile}`);
    });
    return () => { cancelled = true; };
  }, [activeFile, locale, attempt]);

  // The body renders late, so an anchor scrolls only after the body is there.
  useEffect(() => {
    if (current && hash) document.getElementById(safeDecode(hash.slice(1)))?.scrollIntoView();
  }, [current, hash]);

  if (!activeDoc) return <NotFound />;
  const group = DOC_GROUPS.find((one) => one.id === activeDoc.group);
  const groupLabel = (locale === "ko" ? group?.ko : group?.label) || words.group;
  const title = locale === "en" && current?.translated ? (activeDoc.titleEn ?? activeDoc.title) : activeDoc.title;
  const settled = current?.key === key;
  const notice = locale === "en" && current && settled ? (current.translated ? words.note : words.missing) : null;

  if (failed === key) {
    return (
      <Stack gap="xl">
        <PageHeader group={groupLabel} name={title} />
        <Stack gap="md" align="start" role="alert">
          <Text variant="body" ink="secondary">{words.failed}</Text>
          <Button shape="pill" onClick={() => setAttempt((count) => count + 1)}>{words.retry}</Button>
        </Stack>
      </Stack>
    );
  }
  if (current === null) return <Text variant="caption">{words.loading}</Text>;

  return (
    <Stack gap="xl">
      <PageHeader group={groupLabel} name={title} />
      {notice ? <Notice>{notice}</Notice> : null}
      <Contents>{current.text}</Contents>
      <Prose file={activeDoc.file} lang={current.translated ? "en" : "ko"}>{current.text}</Prose>
      <DocPager docs={DOCS} slug={activeDoc.slug} />
    </Stack>
  );
};
