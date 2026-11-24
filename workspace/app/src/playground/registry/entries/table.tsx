import { Badge, IconButton, Stack, Table, Text, type TableCellProps, type TableHeaderProps, type TableProps } from "@studio-baeks/paper-ui";

import { glyph } from "../demo";
import { named } from "../jsx";
import { boolControl, defineSpec, enumControl, flag, local, pick, vocab } from "../schema";
import { pick as inLocale, useSiteLocale } from "../../../site/locale";

const WORDS = {
  ko: { history: "출력 기록", temps: "온도", file: "파일", result: "결과", started: "시작", time: "출력 시간", filament: "필라멘트", delete: "삭제", completed: "완료", cancelled: "취소", failed: "실패", name: "이름", state: "상태", current: "현재", target: "목표", hotend: "핫엔드", bed: "베드", off: "꺼짐" },
  en: { history: "Print history", temps: "Temperatures", file: "File", result: "Result", started: "Started", time: "Print time", filament: "Filament", delete: "Delete", completed: "Completed", cancelled: "Cancelled", failed: "Failed", name: "Name", state: "State", current: "Current", target: "Target", hotend: "Hotend", bed: "Bed", off: "off" },
};

const JOBS = [
  { id: "1", file: "benchy.gcode", result: "completed", started: "11/14 09:20", time: "1h 12m", filament: "4.82 m" },
  { id: "2", file: "bracket_v3.gcode", result: "completed", started: "11/13 15:40", time: "2h 41m", filament: "9.07 m" },
  { id: "3", file: "calibration_cube_20mm_with_a_long_name.gcode", result: "cancelled", started: "11/13 22:05", time: "0h 08m", filament: "0.31 m" },
  { id: "4", file: "spool_holder.gcode", result: "failed", started: "11/12 18:11", time: "0h 52m", filament: "2.66 m" },
] as const;

const ACCENT = { completed: "success", cancelled: "warning", failed: "error" } as const;

export default defineSpec({
  name: "Table",
  blurb: {
    ko: "데이터 표입니다. 네이티브 table 위에 서서 의미 구조와 colSpan, 열 폭 계산은 브라우저가 맡고, Head · Body · Row · Header · Cell을 JSX 구조 그대로 놓습니다. density는 compact · regular · comfortable 세 단계로 칸의 위아래 여백(xs · sm · md)을 정하므로 한 줄 글자의 행 높이가 단계마다 달라지고, 컨트롤 크기와는 다른 축입니다. 머리는 조용한 글자, 선은 머리 아래와 행 사이에만 긋고 마지막 행 뒤에는 긋지 않습니다. numeric은 열을 끝에 맞추고 숫자 폭을 같게 합니다. inset은 첫 칸과 마지막 칸이 상자 가장자리에서 떨어지는 거리라, 패널 안쪽 여백에 표 글자를 맞출 수 있습니다. Row의 selected와 hoverable, Header의 sort와 onSort, Cell의 truncate, 열을 줄이는 hideBelow가 있고, 표가 상자보다 넓거나 maxHeight보다 길면 상자가 스크롤되고, 그때만 키보드가 닿는 탭 정지가 되며 표에 이름이 있으면 같은 이름의 region이 됩니다.",
    en: "A data table. It stands on the native table, so the semantics, colSpan and column sizing stay the browser's, and Head, Body, Row, Header and Cell are laid out as the JSX they draw. density is the cells' block padding in three steps, compact, regular and comfortable (xs, sm, md), so the height of a one-line row follows the step, and it is a different axis from control size. The header is quiet text, and a line runs only under it and between the rows, not after the last. numeric ends a column's alignment in digits of one width. inset is how far the first and last cell stand from the box's edge, so a table's text can line up with a panel's padding. Row takes selected and hoverable, Header sort and onSort, Cell truncate, and hideBelow drops a column; when the table is wider than its box or taller than maxHeight, the box scrolls and becomes a Tab stop, and a named table makes it a region of the same name.",
  },
  controls: [
    enumControl<TableProps, "density">("density", vocab("DENSITIES")),
    enumControl<TableProps, "inset">("inset", vocab("SPACES")),
    boolControl<TableProps, "stickyHeader">("stickyHeader"),
    boolControl<TableProps, "maxHeight">("maxHeight", false, { example: { ko: "md", en: "md" }, type: "Dimension" }),
    enumControl<TableHeaderProps, "sort">("sort", local<TableHeaderProps, "sort">()(["ascending", "descending", "none"], "Table.Header's own union: the order the column is sorted in"), { target: "Table.Header", initial: "ascending" }),
    boolControl<TableCellProps, "truncate">("truncate", false, { target: "Table.Cell" }),
  ],
  defaults: { density: "regular", sort: "none" },
  omitted: {
    children: "the sample's own content, written in the sample's words",
    width: "a column axis the sample sets on its own columns",
    maxWidth: "a column axis the sample sets on its own columns",
    minWidth: "a column axis the sample sets on its own columns",
    hideBelow: "a column axis the sample sets on its own columns",
    numeric: "a column axis the sample sets on its own columns",
    onSort: "a function; a select cannot hold one",
  },
  sheet: { strips: [{ key: "density" }] },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    return (
      <Table
        aria-label={w.history}
        density={pick<NonNullable<TableProps["density"]>>(state, "density")}
        inset={pick<NonNullable<TableProps["inset"]>>(state, "inset")}
        stickyHeader={flag(state, "stickyHeader")}
        maxHeight={flag(state, "maxHeight") ? "md" : undefined}
      >
        <Table.Head>
          <Table.Row>
            <Table.Header minWidth="md" sort={pick<NonNullable<TableHeaderProps["sort"]>>(state, "sort")} onSort={named("sort", () => undefined)}>{w.file}</Table.Header>
            <Table.Header>{w.result}</Table.Header>
            <Table.Header numeric>{w.started}</Table.Header>
            <Table.Header numeric hideBelow="md">{w.time}</Table.Header>
            <Table.Header numeric hideBelow="md">{w.filament}</Table.Header>
            <Table.Header>{w.delete}</Table.Header>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {JOBS.map((job) => (
            <Table.Row key={job.id} hoverable selected={job.id === "2"}>
              <Table.Cell truncate={flag(state, "truncate")}>{job.file}</Table.Cell>
              <Table.Cell><Badge size="xs" accent={ACCENT[job.result]} dot>{w[job.result]}</Badge></Table.Cell>
              <Table.Cell numeric>{job.started}</Table.Cell>
              <Table.Cell numeric hideBelow="md">{job.time}</Table.Cell>
              <Table.Cell numeric hideBelow="md">{job.filament}</Table.Cell>
              <Table.Cell><IconButton size="xs" variant="ghost" aria-label={`${w.delete} ${job.file}`}>{glyph.trash}</IconButton></Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    );
  },
  Stage: ({ subject, state }) => {
    const { locale } = useSiteLocale();
    const w = inLocale(WORDS, locale);
    const density = pick<NonNullable<TableProps["density"]>>(state, "density");
    return (
      <Stack gap="xl">
        {subject}
        <Stack gap="sm">
          <Text variant="label" ink="tertiary">{w.temps}</Text>
          <Table aria-label={w.temps} density={density}>
            <Table.Head>
              <Table.Row><Table.Header>{w.name}</Table.Header><Table.Header>{w.state}</Table.Header><Table.Header numeric>{w.current}</Table.Header><Table.Header numeric>{w.target}</Table.Header></Table.Row>
            </Table.Head>
            <Table.Body>
              <Table.Row><Table.Header scope="row">{w.hotend}</Table.Header><Table.Cell>42%</Table.Cell><Table.Cell numeric>215.4°C</Table.Cell><Table.Cell numeric>215°C</Table.Cell></Table.Row>
              <Table.Row><Table.Header scope="row">{w.bed}</Table.Header><Table.Cell>{w.off}</Table.Cell><Table.Cell numeric>24.1°C</Table.Cell><Table.Cell numeric>0°C</Table.Cell></Table.Row>
            </Table.Body>
          </Table>
        </Stack>
      </Stack>
    );
  },
});
