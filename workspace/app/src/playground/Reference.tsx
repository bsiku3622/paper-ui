import { Fragment } from "react";
import { Link as RouterLink } from "react-router-dom";

import { Link, Stack, Surface, Table, Text, useResolvedTheme } from "@studio-baeks/paper-ui";
import type { SurfaceFill } from "@studio-baeks/paper-ui/tokens";

import { joinClass } from "../joinClass";
import { pick as inLocale, useSiteLocale, useWords, type Bilingual, type SiteLocale } from "../site/locale";
import { ScrollRegion, useScrollLabel } from "../site/ScrollRegion";
import { SectionHeading } from "../site/SectionHeading";
import { previewStageTrack } from "./detail.css";
import { initialState, normalized, type Control, type Entry, type SheetAxis, type State } from "./registry";
import * as r from "./reference.css";

export const DEFAULT_MARK = " (default)";

const exampleOf = (control: Control, locale: SiteLocale): string | undefined => (control.example ? inLocale(control.example, locale) : undefined);

const REFERENCE_WORDS = {
  ko: {
    props: "Props 표",
    note: "이 쪽에서 만지는 prop입니다. native 속성과 이벤트 처리기까지 모두 적은 목록은 ",
    atomsDocs: "Atoms 문서",
    noteEnd: "에 있습니다.",
    type: "타입",
    default: "기본값",
    example: (example: string) => `예: ${example}`,
    all: "모든 조합",
  },
  en: {
    props: "Props table",
    note: "The props this page moves. The full list, with native attributes and event handlers, is in the ",
    atomsDocs: "Atoms docs",
    noteEnd: ".",
    type: "Type",
    default: "Default",
    example: (example: string) => `e.g. ${example}`,
    all: "All combinations",
  },
} as const;

const REFERENCE_WORDS_ALL: Bilingual = { ko: REFERENCE_WORDS.ko.all, en: REFERENCE_WORDS.en.all };

const isAnswer = (control: Control) => control.kind === "enum" && control.options.length === 2 && control.options.includes("true") && control.options.includes("false");

const typeOf = (control: Control): string => {
  if (control.type) return control.type;
  if (control.kind === "bool" || isAnswer(control)) return "boolean";
  if (control.kind === "text") return control.bind === "children" ? "ReactNode" : "string";
  return `${control.options.join(" · ")}${control.source.kind === "sample" ? " …" : ""}`;
};

const restingOf = (control: Control, defaults: Readonly<Record<string, unknown>>): string => {
  const own = defaults[control.prop];
  if (own !== undefined) return String(own);
  if (control.kind === "bool") return control.type ? "—" : "false";
  if (control.kind === "enum") return control.rootDefault ?? control.omitted ?? "—";
  return "—";
};

export const PropsTable = ({ entry }: { entry: Entry }) => {
  const { locale } = useSiteLocale();
  const w = useWords(REFERENCE_WORDS);
  const root = entry.controls.filter((control, index, all) => control.target === undefined && all.findIndex((other) => other.target === undefined && other.prop === control.prop) === index);
  // A component whose props all sit on a part (Dialog.Content) would show an empty table, so the parts' props stand in.
  const own = root.length > 0 ? root : entry.controls.filter((control, index, all) => all.findIndex((other) => other.prop === control.prop) === index);
  return (
    <Stack as="section" gap="sm">
      <Stack gap="xs">
        <SectionHeading title={w.props} variant="label" />
        <Text variant="caption" ink="secondary">
          {w.note}<Link as={RouterLink} to="/docs/atoms">{w.atomsDocs}</Link>{w.noteEnd}
        </Text>
      </Stack>
      <Surface fill="raised" border radius="lg">
        <Table aria-label={w.props} inset="lg">
          <Table.Head>
            <Table.Row>
              <Table.Header>Prop</Table.Header>
              <Table.Header>{w.type}</Table.Header>
              <Table.Header>{w.default}</Table.Header>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {own.map((control) => {
              const example = exampleOf(control, locale);
              return (
                <Table.Row key={control.key}>
                  <Table.Cell>
                    <Stack gap="xs">
                      <Text as="code" className={r.word} variant="caption" family="mono" ink="primary">{control.prop}</Text>
                      {example === undefined ? null : <Text variant="caption" ink="secondary">{w.example(example)}</Text>}
                    </Stack>
                  </Table.Cell>
                  <Table.Cell><Text variant="caption" family="mono" ink="secondary">{typeOf(control)}</Text></Table.Cell>
                  <Table.Cell><Text className={r.word} variant="caption" family="mono" ink="primary">{restingOf(control, entry.defaults)}</Text></Table.Cell>
                </Table.Row>
              );
            })}
          </Table.Body>
        </Table>
      </Surface>
    </Stack>
  );
};

type AxisValue = { value: string | boolean | undefined; label: string };

export const axisValues = (entry: Entry, key: string): AxisValue[] => {
  const control = entry.controls.find((candidate) => candidate.key === key);
  if (!control || control.kind === "text") throw new Error(`${entry.name}'s sheet names ${key}, which is not one of its selects or switches.`);
  const own = entry.defaults[control.prop];
  if (control.kind === "bool") return [false, true].map((value) => ({ value, label: `${value}${value === (own === true) ? DEFAULT_MARK : ""}` }));
  const resting = own === undefined ? control.rootDefault : String(own);
  const restingChoice = resting !== undefined && control.options.includes(resting);
  const values = control.options.map((option) => ({ value: option, label: `${control.labels?.[option] ?? option}${restingChoice && option === resting ? DEFAULT_MARK : ""}` }));
  return control.required || restingChoice ? values : [{ value: undefined, label: `${control.omitted ?? "none"}${DEFAULT_MARK}` }, ...values];
};

const stripTitle = (axis: SheetAxis) => {
  const held = Object.entries(axis.with ?? {}).map(([key, value]) => `${key}="${String(value)}"`);
  return held.length === 0 ? axis.key : `${axis.key} · ${held.join(" ")}`;
};

const TOP_ALIGNED_STRIPS: readonly string[] = ["calendar", "range-calendar"];

export type SheetGround = SurfaceFill | "track";

export const groundCard = (ground: SheetGround, theme: string) =>
  ground === "track" ? { className: joinClass(r.sheet, previewStageTrack) } : { fill: ground, shadow: true, border: theme === "dark" && ground !== "raised", className: r.sheet };

export const VariantSheet = ({ entry, harness, ground }: { entry: Entry; harness: unknown; ground: SheetGround }) => {
  const { locale } = useSiteLocale();
  const w = useWords(REFERENCE_WORDS);
  const theme = useResolvedTheme();
  const scrollLabel = useScrollLabel(REFERENCE_WORDS_ALL);
  const { sheet, Stage } = entry;
  if (!sheet) return null;
  const base = normalized(entry, { ...initialState(entry, locale), ...sheet.base });
  const draw = (values: State) => {
    const state = normalized(entry, { ...base, ...values });
    const subject = entry.subject(state, harness, locale);
    return <div className={r.drawing}>{Stage ? <Stage subject={subject} state={state} harness={harness} /> : subject}</div>;
  };
  const { matrix, strips = [] } = sheet;
  const card = groundCard(ground, theme);
  const rows = matrix ? axisValues(entry, matrix.rows) : [];
  const columns = matrix ? axisValues(entry, matrix.columns) : [];
  return (
    <Stack as="section" gap="sm">
      <SectionHeading title={w.all} variant="label" />
      <Surface {...card} data-testid="variant-sheet">
        <ScrollRegion key={`${entry.name}-${locale}`} className={r.sheetScroll} label={scrollLabel}>
          <div inert aria-hidden>
            <Stack gap="xl">
              {matrix ? (
                <Stack gap="sm">
                  <Text variant="caption" family="mono" ink="secondary">{`${matrix.rows} × ${matrix.columns}`}</Text>
                  <div className={r.matrix} style={{ gridTemplateColumns: `max-content repeat(${columns.length}, max-content)` }} data-sheet="matrix">
                    <span />
                    {columns.map((column) => <Text key={column.label} variant="caption" family="mono" ink="tertiary">{column.label}</Text>)}
                    {rows.map((row) => (
                      <Fragment key={row.label}>
                        <Text className={r.rowHead} variant="caption" family="mono" ink="tertiary">{row.label}</Text>
                        {columns.map((column) => <Fragment key={column.label}>{draw({ [matrix.rows]: row.value, [matrix.columns]: column.value })}</Fragment>)}
                      </Fragment>
                    ))}
                  </div>
                </Stack>
              ) : null}
              {strips.map((axis) => (
                <Stack key={stripTitle(axis)} gap="sm">
                  <Text variant="caption" family="mono" ink="secondary">{stripTitle(axis)}</Text>
                  <div className={joinClass(r.strip, TOP_ALIGNED_STRIPS.includes(entry.slug) && r.stripTop)} data-sheet="strip">
                    {axisValues(entry, axis.key).map((step) => (
                      <div key={step.label} className={r.stripCell}>
                        {draw({ ...axis.with, [axis.key]: step.value })}
                        <Text variant="caption" family="mono" ink="tertiary">{step.label}</Text>
                      </div>
                    ))}
                  </div>
                </Stack>
              ))}
            </Stack>
          </div>
        </ScrollRegion>
      </Surface>
    </Stack>
  );
};
