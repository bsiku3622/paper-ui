import { useId, type ReactNode } from "react";

import { Inline, SegmentControl, Surface, Text, useResolvedTheme } from "@studio-baeks/paper-ui";

import { joinClass } from "../joinClass";
import { useWords, type Bilingual, type SiteLocale } from "../site/locale";
import type { Entry, State } from "./registry";
import { PREVIEW_DIRS, PREVIEW_THEMES, PREVIEW_WIDTHS, type PreviewBackground, type PreviewDir, type PreviewTheme, type PreviewWidth } from "./urlState";
import * as s from "./detail.css";

const TOOLBAR_WORDS = {
  ko: {
    toolbar: "미리보기 환경",
    note: "Select 목록 · Dialog처럼 바깥 층에 그려지는 부품은 미리보기 밖에 그려져, 방향과 테마는 페이지를 따릅니다.",
    dir: "미리보기 방향",
    width: "미리보기 폭",
    theme: "미리보기 테마",
    fluid: "가득",
    page: "페이지",
    light: "라이트",
    dark: "다크",
  },
  en: {
    toolbar: "Preview environment",
    note: "Parts drawn in an outer layer, such as the Select list and Dialog, sit outside the preview, so they follow the page direction and theme.",
    dir: "Preview direction",
    width: "Preview width",
    theme: "Preview theme",
    fluid: "Fluid",
    page: "Page",
    light: "Light",
    dark: "Dark",
  },
} as const satisfies Bilingual<Record<string, string>>;

export type PreviewEnvironment = { dir: PreviewDir; w: PreviewWidth; theme: PreviewTheme };

export const PreviewToolbar = ({ value, onChange }: { value: PreviewEnvironment; onChange: (next: PreviewEnvironment) => void }) => {
  const w = useWords(TOOLBAR_WORDS);
  const noteId = useId();
  const labels: Record<PreviewWidth | PreviewTheme, string> = { fluid: w.fluid, 390: "390", 768: "768", page: w.page, light: w.light, dark: w.dark };
  return (
    <Inline gap="sm" align="center" wrap className={s.previewToolbar} role="group" aria-label={w.toolbar} aria-describedby={noteId}>
      <SegmentControl aria-label={w.dir} variant="outline" shape="rounded" size="sm" value={value.dir} onValueChange={(dir) => onChange({ ...value, dir: dir as PreviewDir })}>
        {PREVIEW_DIRS.map((dir) => <SegmentControl.Item key={dir} value={dir}>{dir.toUpperCase()}</SegmentControl.Item>)}
      </SegmentControl>
      <SegmentControl aria-label={w.width} variant="outline" shape="rounded" size="sm" value={value.w} onValueChange={(width) => onChange({ ...value, w: width as PreviewWidth })}>
        {PREVIEW_WIDTHS.map((width) => <SegmentControl.Item key={width} value={width}>{labels[width]}</SegmentControl.Item>)}
      </SegmentControl>
      <SegmentControl aria-label={w.theme} variant="outline" shape="rounded" size="sm" value={value.theme} onValueChange={(theme) => onChange({ ...value, theme: theme as PreviewTheme })}>
        {PREVIEW_THEMES.map((theme) => <SegmentControl.Item key={theme} value={theme}>{labels[theme]}</SegmentControl.Item>)}
      </SegmentControl>
      {value.dir === "rtl" || value.theme !== "page" ? <Text variant="caption" ink="secondary" id={noteId}>{w.note}</Text> : null}
    </Inline>
  );
};

export type PaneEnvironment = { background: PreviewBackground; theme: PreviewTheme; dir: PreviewDir; width: PreviewWidth };

export type PaneProps = PaneEnvironment & { entry: Entry; state: State; harness: unknown; locale: SiteLocale; testid: string; children?: ReactNode };

export const PreviewPane = ({ entry, state, harness, locale, background, theme, dir, width, testid, children }: PaneProps) => {
  const { Stage } = entry;
  const page = useResolvedTheme();
  const subject = entry.subject(state, harness, locale);
  const stage = Stage ? <Stage subject={subject} state={state} harness={harness} /> : subject;
  const flush = entry.preview === "flush";
  const own = theme === "page" ? undefined : theme;
  const edged = width !== "fluid";
  const sized = width === "fluid" ? undefined : s.previewSized[width];
  return (
    <div className={joinClass(s.previewFrame, sized)}>
      {background === "track" ? (
        <Surface theme={own} dir={dir} className={joinClass(s.previewStage, flush && s.previewStageFlush, s.previewStageTrack, edged && s.previewEdge)} data-preview-background={background} data-testid={testid}>
          {stage}
        </Surface>
      ) : (
        <Surface theme={own} dir={dir} fill={background} shadow={!flush} border={!flush && (own ?? page) === "dark" && background !== "raised"} className={joinClass(s.previewStage, flush && s.previewStageFlush, edged && s.previewEdge)} data-preview-background={background} data-testid={testid}>
          {stage}
        </Surface>
      )}
      {children}
    </div>
  );
};
