import { useEffect, useId, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router-dom";

import { Button, EmptyState, IconButton, Inline, Pressable, SegmentControl, Stack, Surface, Text, SelectableGroup, VisuallyHidden, useResolvedTheme } from "@studio-baeks/paper-ui";
import type { SurfaceFill } from "@studio-baeks/paper-ui/tokens";

import { CheckIcon, CloseIcon, EditIcon } from "../compositions/icons";
import { joinClass } from "../joinClass";
import { pick as inLocale, useSiteLocale, useWords, type Bilingual } from "../site/locale";
import { PageHeader } from "../site/PageHeader";
import { SectionHeading } from "../site/SectionHeading";
import { ScrollRegion, useScrollLabel } from "../site/ScrollRegion";
import { useCopy } from "../site/useCopy";
import { codeOf, entryBySlug, importsOf, initialState, normalized, stateFromCode, type State } from "./registry";
import type { Entry } from "./registry";
import { ControlRow } from "./ControlRow";
import { A11yPanel } from "./A11yPanel";
import { PropsTable, VariantSheet } from "./Reference";
import { StateStrip } from "./StateStrip";
import { Caption, CompareBar, CompareCell, PinnedPane, type Pin } from "./Compare";
import { PreviewPane, PreviewToolbar } from "./PreviewToolbar";
import { DEFAULT_EXTRAS, PREVIEW_BACKGROUNDS, decodeState, encodeState, type PreviewBackground } from "./urlState";
import * as s from "./detail.css";

const PREVIEW_SURFACE_KEY = "paper-ui-preview-surface";
const COPY_IMPORTS_KEY = "paper-ui-copy-imports";
const FOLDED = { surface: "sunken", into: "canvas" } as const satisfies Record<string, SurfaceFill>;
const FOLDED_TITLE: Bilingual = { ko: "다크에서는 canvas와 같은 단계", en: "In dark, the same step as canvas" };

const DETAIL_WORDS = {
  ko: { copied: "복사됨", copy: "복사", copyLink: "링크 복사", pin: "고정", copyAs: "복사할 내용", jsxOnly: "JSX", withImports: "가져오기 포함", closeEdit: "코드 편집 닫기", edit: "코드 편집", editor: "컴포넌트 코드 편집", background: "미리보기 배경", backgroundSuffix: "배경", code: "코드", props: "Props", reset: "초기화", propsOnly: "props만 코드에 반영됩니다", none: "토글할 prop이 없습니다. 위 미리보기가 기본 형태입니다." },
  en: { copied: "Copied", copy: "Copy", copyLink: "Copy link", pin: "Pin", copyAs: "What Copy puts on the clipboard", jsxOnly: "JSX", withImports: "With imports", closeEdit: "Close code editor", edit: "Edit code", editor: "Edit component code", background: "Preview background", backgroundSuffix: "background", code: "Code", props: "Props", reset: "Reset", propsOnly: "Only props are reflected in the code", none: "There are no props to toggle. The preview above is its default form." },
} as const satisfies Bilingual<Record<string, string>>;

const CODE_NAME: Bilingual = { ko: "코드", en: "Code" };

const readPreviewBackground = (given?: PreviewBackground): PreviewBackground => {
  if (given) return given;
  try {
    const stored = window.localStorage.getItem(PREVIEW_SURFACE_KEY);
    if (stored === "well") {
      window.localStorage.setItem(PREVIEW_SURFACE_KEY, "track");
      return "track";
    }
    return PREVIEW_BACKGROUNDS.find((background) => background === stored) ?? "raised";
  } catch {
    return "raised";
  }
};

// Provider writes the theme to the document in its own effect, so the colours are read a frame later.
const useFoldedSurfaces = () => {
  const theme = useResolvedTheme();
  const probes = useRef<HTMLDivElement>(null);
  const [folded, setFolded] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const [front, back] = Array.from(probes.current?.children ?? [], (probe) => getComputedStyle(probe).backgroundColor);
      setFolded(front !== undefined && front === back);
    });
    return () => cancelAnimationFrame(frame);
  }, [theme]);
  return { probes, folded };
};

const readCopyImports = (): boolean => {
  try {
    return window.localStorage.getItem(COPY_IMPORTS_KEY) === "1";
  } catch {
    return false;
  }
};

export const CodeBlock = ({ code, imports, onChange, error }: { code: string; imports: () => string; onChange: (code: string) => void; error?: string }) => {
  const w = useWords(DETAIL_WORDS);
  const scrollLabel = useScrollLabel(CODE_NAME);
  const errorId = useId();
  const [editing, setEditing] = useState(false);
  const [withImports, setWithImports] = useState(readCopyImports);
  const chooseCopy = (next: string) => {
    setWithImports(next === "imports");
    try { window.localStorage.setItem(COPY_IMPORTS_KEY, next === "imports" ? "1" : "0"); } catch { return; }
  };
  const lines = withImports ? imports() : "";
  const [copied, copy] = useCopy(lines ? `${lines}\n\n${code}` : code);
  return (
    <Surface fill={editing ? "sunken" : "raised"} radius="md" shadow className={joinClass(s.codeBlock, error && s.codeBlockError)} data-testid="code-block">
      <div className={s.codeActions}>
        <SegmentControl aria-label={w.copyAs} variant="outline" shape="rounded" size="sm" value={withImports ? "imports" : "jsx"} onValueChange={chooseCopy}>
          <SegmentControl.Item value="jsx">{w.jsxOnly}</SegmentControl.Item>
          <SegmentControl.Item value="imports">{w.withImports}</SegmentControl.Item>
        </SegmentControl>
        <Button variant="soft" size="sm" fontSize="label" onClick={copy}>{copied ? w.copied : w.copy}</Button>
        <VisuallyHidden role="status">{copied ? w.copied : ""}</VisuallyHidden>
        <IconButton
          variant="soft"
          size="sm"
          aria-label={editing ? w.closeEdit : w.edit}
          className={s.codeEdit}
          onClick={() => setEditing((current) => !current)}
        >
          {editing ? <CloseIcon /> : <EditIcon />}
        </IconButton>
      </div>
      {editing ? <textarea className={s.codeEditor} value={code} onChange={(event) => onChange(event.currentTarget.value)} spellCheck={false} aria-label={w.editor} aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : undefined} /> : <ScrollRegion as="pre" label={scrollLabel}><code>{code}</code></ScrollRegion>}
      {editing ? <Text variant="caption" ink="secondary" className={s.codeNote} data-testid="code-sync-note">{w.propsOnly}</Text> : null}
      {lines ? <Text as="div" variant="caption" family="mono" ink="secondary" className={s.codeImports} data-testid="code-imports">{lines}</Text> : null}
      <div aria-live="polite">{error ? <Text id={errorId} variant="caption" ink="error" className={s.codeError}>{error}</Text> : null}</div>
    </Surface>
  );
};

const DetailView = ({ entry }: { entry: Entry }) => {
  const { useHarness } = entry;
  const { locale } = useSiteLocale();
  const w = useWords(DETAIL_WORDS);
  const harness = useHarness();
  const [linked] = useState(() => decodeState(entry, window.location.search, locale));
  const [state, setState] = useState<State>(linked.state);
  const [previewBackground, setPreviewBackground] = useState<PreviewBackground>(() => readPreviewBackground(linked.extras.bg));
  const [backgroundChosen, setBackgroundChosen] = useState(linked.extras.bg !== undefined);
  const navigate = useNavigate();
  const { hash } = useLocation();
  const [copiedLink, setCopiedLink] = useState(false);
  const [pin, setPin] = useState<Pin>();
  const [environment, setEnvironment] = useState({ dir: linked.extras.dir ?? DEFAULT_EXTRAS.dir, w: linked.extras.w ?? DEFAULT_EXTRAS.w, theme: linked.extras.theme ?? DEFAULT_EXTRAS.theme });
  const query = encodeState(entry, state, { bg: backgroundChosen ? previewBackground : DEFAULT_EXTRAS.bg, ...environment }, locale);
  const [draft, setDraft] = useState<string>();
  const [codeError, setCodeError] = useState<string>();
  const { probes, folded } = useFoldedSurfaces();
  const code = draft ?? codeOf(entry, state, harness, locale);
  useEffect(() => {
    if (query !== window.location.search.replace(/^\?/, "")) navigate({ search: query, hash }, { replace: true, preventScrollReset: true });
  }, [query, hash, navigate]);
  const copyLink = () => {
    navigator.clipboard?.writeText(`${window.location.origin}${window.location.pathname}${query ? `?${query}` : ""}`).then(
      () => {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 1200);
      },
      () => {},
    );
  };
  const selectPreviewBackground = (background: PreviewBackground) => {
    setPreviewBackground(background);
    setBackgroundChosen(true);
    try { window.localStorage.setItem(PREVIEW_SURFACE_KEY, background); } catch { /* Storage can be unavailable; the choice then lasts only for this visit. */ }
  };
  const set = (key: string) => (v: string | boolean | undefined) => {
    setState((current) => normalized(entry, { ...current, [key]: v }));
    setDraft(undefined);
    setCodeError(undefined);
  };
  const reset = () => {
    setState(normalized(entry, initialState(entry, locale)));
    setPreviewBackground("raised");
    setBackgroundChosen(false);
    setEnvironment({ dir: DEFAULT_EXTRAS.dir, w: DEFAULT_EXTRAS.w, theme: DEFAULT_EXTRAS.theme });
    setDraft(undefined);
    setCodeError(undefined);
  };
  const swap = () => {
    if (!pin) return;
    setPin({ state, theme: environment.theme });
    setState(pin.state);
    setEnvironment({ ...environment, theme: pin.theme });
    setDraft(undefined);
    setCodeError(undefined);
  };
  const editCode = (nextCode: string) => {
    setDraft(nextCode);
    const parsed = stateFromCode(entry, nextCode, state, locale);
    if ("error" in parsed) {
      setCodeError(parsed.error);
      return;
    }
    setState(parsed.state);
    setCodeError(undefined);
  };

  return (
    <Stack gap="xl">
      <PageHeader group={entry.part === "primitives" ? `Primitives / ${entry.group}` : entry.group} name={entry.name} description={inLocale(entry.blurb, locale)} />

      <div className={s.detailBody}>
        <Stack gap="xl" className={s.previewColumn}>
          <Stack gap="md">
            <div className={pin ? s.compare : undefined} data-testid={pin ? "compare" : undefined}>
              {pin ? (
                <CompareCell caption={<Caption entry={entry} pin={pin} state={state} theme={environment.theme} side="pinned" />}>
                  <PinnedPane entry={entry} state={pin.state} locale={locale} background={previewBackground} theme={pin.theme} dir={environment.dir} width={environment.w} testid="preview-stage-pinned" />
                </CompareCell>
              ) : null}
              <CompareCell caption={pin ? <Caption entry={entry} pin={pin} state={state} theme={environment.theme} side="live" /> : null}>
                <PreviewPane entry={entry} state={state} harness={harness} locale={locale} background={previewBackground} theme={environment.theme} dir={environment.dir} width={environment.w} testid="preview-stage">
                  <div ref={probes} hidden>
                    {[FOLDED.surface, FOLDED.into].map((surface) => <Surface key={surface} fill={surface} />)}
                  </div>
                  <SelectableGroup
                    className={s.surfaceSwitcher}
                    aria-label={w.background}
                    selectionRequired
                    selectedValues={[previewBackground]}
                    onSelectedValuesChange={(values) => {
                      const next = PREVIEW_BACKGROUNDS.find((background) => background === values[0]);
                      if (next) selectPreviewBackground(next);
                    }}
                  >
                    {PREVIEW_BACKGROUNDS.map((background) => (
                      <Pressable
                        as={SelectableGroup.Item}
                        key={background}
                        value={background}
                        className={s.surfaceButton[background]}
                        aria-label={`${background} ${w.backgroundSuffix}`}
                        title={background === FOLDED.surface && folded ? inLocale(FOLDED_TITLE, locale) : `${background} ${w.backgroundSuffix}`}
                      >
                        {previewBackground === background ? <CheckIcon size="caption" /> : null}
                      </Pressable>
                    ))}
                  </SelectableGroup>
                </PreviewPane>
              </CompareCell>
            </div>
            {pin ? <CompareBar onSwap={swap} onUnpin={() => setPin(undefined)} /> : null}
            <PreviewToolbar value={environment} onChange={setEnvironment} />
            <Stack gap="xs">
              <SectionHeading title={w.code} variant="label" />
              <CodeBlock code={code} imports={() => importsOf(entry, state, harness, locale)} onChange={editCode} error={codeError} />
            </Stack>
          </Stack>
          {entry.part !== "primitives" ? (
            <>
              <PropsTable entry={entry} />
              <VariantSheet entry={entry} harness={harness} ground={previewBackground} />
              <StateStrip entry={entry} state={state} harness={harness} ground={previewBackground} />
            </>
          ) : null}
          <A11yPanel entry={entry} state={state} />
        </Stack>

        <Surface fill="raised" radius="lg" padding="lg" elevation="sticky" shadow className={s.propsPanel}>
          <Stack gap="lg">
            <Inline justify="between" align="center" wrap gap="xs">
              <SectionHeading title={w.props} variant="label" />
              <Inline gap="xs" align="center" wrap>
                <Button variant="muted" size="sm" shape="rounded" onClick={() => setPin({ state, theme: environment.theme })}>{w.pin}</Button>
                <Button variant="soft" size="sm" shape="rounded" onClick={copyLink}>{copiedLink ? w.copied : w.copyLink}</Button>
                {entry.controls.length > 0 && (
                  <Button variant="muted" size="sm" shape="rounded" onClick={reset}>
                    {w.reset}
                  </Button>
                )}
              </Inline>
            </Inline>
            {entry.controls.length === 0 ? (
              <EmptyState size="sm" title={w.none} />
            ) : (
              <Stack gap="md">
                {entry.controls.map((c) => (
                  <ControlRow key={c.key} control={c} value={state[c.key]} defaults={entry.defaults} onChange={set(c.key)} />
                ))}
              </Stack>
            )}
          </Stack>
        </Surface>
      </div>
    </Stack>
  );
};

export const ComponentDetail = () => {
  const { slug = "" } = useParams();
  const entry = entryBySlug(slug);
  const { locale } = useSiteLocale();
  if (!entry) return <Navigate to="/playground" replace />;
  return <DetailView entry={entry} key={`${entry.slug}:${locale}`} />;
};
