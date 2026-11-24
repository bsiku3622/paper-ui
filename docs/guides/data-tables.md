# 데이터 표

이 페이지는 기록의 목록을 보여 주는 화면을 짭니다. 제목 줄이 있는 패널 안에 걸러내기 줄과 표를 놓고, 정렬 · 선택 · 로딩 · 빈 목록 · 오류 · 행 동작을 한 컴포넌트로 묶습니다. Table은 `columns`와 `rows`를 받아 대신 짜 주지 않으므로, 상태를 쥐는 일은 모두 앱의 것이고 이 페이지가 그 순서를 보여 줍니다.

## 구조

```text
Panel (제목 · actions)
  걸러내기 줄   검색 Field · 범위 SegmentControl
  Table         정렬 머리 · 선택 칸 · 행 동작
    빈 목록이면 머리는 그대로 두고 한 칸을 가로지르는 EmptyState
```

Panel은 바탕 위의 첫 면이라 그림자와 면을 맡고, 안의 표와 줄은 그 위에서 면 없이 붙습니다. 걸러내기 줄과 표를 가장자리까지 채우려고 `flush`를 주고, 줄에는 `Inline`의 `padding`으로 안쪽 여백을 직접 줍니다. 표는 `flush` 몸통 안에서 `inset` 없이도 첫 칸의 글자가 제목에 맞습니다([Panel](../components/panel.md)).

## 전체 코드

```tsx
import { useEffect, useMemo, useState } from "react";
import { Badge, Box, Button, Checkbox, Dialog, EmptyState, Field, Icon, IconButton, Inline, Notice, Panel, Progress, SegmentControl, Table, Text, VisuallyHidden, announce, type TableSort } from "@studio-baeks/paper-ui";

type Job = { id: string; file: string; state: "done" | "failed"; minutes: number };
type SortKey = "file" | "minutes";
type Direction = "ascending" | "descending";

export function JobsPanel({ jobs, status, retry, remove }: { jobs: Job[]; status: "loading" | "error" | "ready"; retry: () => void; remove: (ids: string[]) => void }) {
  const [query, setQuery] = useState("");
  const [state, setState] = useState("all");
  const [sort, setSort] = useState<{ key: SortKey; direction: Direction }>({ key: "file", direction: "ascending" });
  const [selected, setSelected] = useState<string[]>([]);
  const [pending, setPending] = useState<string[]>([]);

  useEffect(() => {
    if (status === "loading") announce("Loading jobs");
  }, [status]);

  const rows = useMemo(() => {
    const words = query.trim().toLowerCase();
    const found = jobs.filter((job) => (state === "all" || job.state === state) && job.file.toLowerCase().includes(words));
    const sign = sort.direction === "ascending" ? 1 : -1;
    return [...found].sort((a, b) => sign * (sort.key === "file" ? a.file.localeCompare(b.file) : a.minutes - b.minutes));
  }, [jobs, query, state, sort]);

  const sortBy = (key: SortKey) => setSort((current) => ({ key, direction: current.key === key && current.direction === "ascending" ? "descending" : "ascending" }));
  const directionOf = (key: SortKey): TableSort => (sort.key === key ? sort.direction : "none");
  const allSelected = rows.length > 0 && rows.every((job) => selected.includes(job.id));
  const toggle = (id: string) => setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  const confirm = () => {
    remove(pending);
    setSelected((current) => current.filter((id) => !pending.includes(id)));
    announce(`${pending.length} deleted`);
    setPending([]);
  };

  return (
    <>
      <Panel
        title="Jobs"
        flush
        actions={
          selected.length > 0 ? (
            <Inline gap="sm">
              <Text as="span" variant="caption" ink="secondary">{`${selected.length} selected`}</Text>
              <Button size="sm" accent="error" shape="rounded" onClick={() => setPending(selected)}>Delete</Button>
            </Inline>
          ) : undefined
        }
      >
        <Inline gap="sm" wrap padding="lg">
          <Field aria-label="Search files" type="search" placeholder="Search files" value={query} onChange={(event) => setQuery(event.target.value)} />
          <SegmentControl aria-label="State" variant="outline" shape="rounded" value={state} onValueChange={setState}>
            <SegmentControl.Item value="all">All</SegmentControl.Item>
            <SegmentControl.Item value="done">Done</SegmentControl.Item>
            <SegmentControl.Item value="failed">Failed</SegmentControl.Item>
          </SegmentControl>
        </Inline>
        {status === "loading" ? (
          <Box padding="lg"><Progress aria-label="Loading jobs" /></Box>
        ) : status === "error" ? (
          <Box padding="lg">
            <Notice tone="error" title="Could not load jobs" action={<Button size="xs" variant="ghost" shape="rounded" onClick={retry}>Try again</Button>}>
              Check the connection and try again.
            </Notice>
          </Box>
        ) : (
          <Table aria-label="Jobs">
            <Table.Head>
              <Table.Row>
                <Table.Header>
                  <Checkbox aria-label="Select all jobs" checked={allSelected} indeterminate={selected.length > 0 && !allSelected} onChange={() => setSelected(allSelected ? [] : rows.map((job) => job.id))} />
                </Table.Header>
                <Table.Header minWidth="md" sort={directionOf("file")} onSort={() => sortBy("file")}>File</Table.Header>
                <Table.Header hideBelow="sm">State</Table.Header>
                <Table.Header numeric sort={directionOf("minutes")} onSort={() => sortBy("minutes")}>Minutes</Table.Header>
                <Table.Header><VisuallyHidden>Actions</VisuallyHidden></Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {rows.length === 0 ? (
                <Table.Row>
                  <Table.Cell colSpan={5}>
                    <EmptyState size="sm" title="No jobs match" description="Change the search or the state." action={<Button size="xs" variant="hairline" shape="rounded" onClick={() => { setQuery(""); setState("all"); }}>Clear filters</Button>} />
                  </Table.Cell>
                </Table.Row>
              ) : (
                rows.map((job) => (
                  <Table.Row key={job.id} selected={selected.includes(job.id)}>
                    <Table.Cell><Checkbox aria-label={`Select ${job.file}`} checked={selected.includes(job.id)} onChange={() => toggle(job.id)} /></Table.Cell>
                    <Table.Cell truncate>{job.file}</Table.Cell>
                    <Table.Cell hideBelow="sm"><Badge size="xs" accent={job.state === "done" ? "success" : "error"} dot>{job.state}</Badge></Table.Cell>
                    <Table.Cell numeric>{job.minutes}</Table.Cell>
                    <Table.Cell>
                      <IconButton size="xs" variant="ghost" shape="rounded" aria-label={`Delete ${job.file}`} onClick={() => setPending([job.id])}>
                        <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></Icon>
                      </IconButton>
                    </Table.Cell>
                  </Table.Row>
                ))
              )}
            </Table.Body>
          </Table>
        )}
      </Panel>
      <Dialog open={pending.length > 0} onOpenChange={(open) => { if (!open) setPending([]); }}>
        <Dialog.Content
          role="alertdialog"
          dismissable={false}
          keyboardDismissDisabled
          title={pending.length === 1 ? "Delete this job?" : `Delete ${pending.length} jobs?`}
          description="This cannot be undone."
          actions={
            <>
              <Button as={Dialog.Close} variant="ghost" shape="rounded">Cancel</Button>
              <Button accent="error" shape="rounded" onClick={confirm}>Delete</Button>
            </>
          }
        />
      </Dialog>
    </>
  );
}
```

## 걸러내기 줄

검색은 `Field`, 범위는 컨트롤 높이가 같은 outline `SegmentControl`입니다. 패널 안의 컨트롤이라 모두 `rounded`이고, 알약의 `track` SegmentControl은 홀로 떠 있는 자리용입니다. 선택지가 많아지면 SegmentControl 대신 `Select`로 바꿉니다([부품 고르기](choosing.md)). 걸러낸 결과의 개수가 바뀌었다는 것은 앱이 `announce`로 알려야 읽는 도구에 닿습니다. 빈 목록 문서도 같은 말을 합니다([EmptyState](../molecules/empty-state.md#접근성)).

## 정렬

정렬 상태는 앱이 쥡니다. `Table.Header`에 `onSort`를 주면 내용이 버튼이 되고 방향 화살표가 붙으며, 누르면 `onSort()`가 불릴 뿐입니다. 어느 방향으로 바꿀지와 실제로 줄을 세우는 일은 앱이 하고, 바뀐 `sort`(`ascending` · `descending` · `none`)를 다시 건넵니다. 위 코드의 `sortBy`가 같은 열을 다시 누르면 방향을 뒤집고 다른 열을 누르면 오름차순에서 시작합니다. 현재 정렬 열만 `aria-sort`를 갖고, 나머지 정렬 열은 `none`입니다. 열의 맞춤 축은 `numeric` 하나뿐입니다. 숫자 열은 머리와 칸 모두에 `numeric`을 주어 끝에 맞추고, 글자 열은 아무것도 주지 않으면 시작에 맞습니다([Table](../components/table.md#정렬)).

## 선택

`Table.Row`의 `selected`는 선택 면을 칠하고 `aria-selected`를 알립니다. 선택 칸은 표가 주지 않으므로 위 코드처럼 첫 열에 `Checkbox`를 둡니다. 머리의 Checkbox는 전체 선택이고, 일부만 골랐을 때 `indeterminate`가 됩니다. 각 Checkbox의 이름은 `aria-label`로 줍니다. 고른 개수가 하나 이상이면 패널의 `actions`에 "N selected"와 일괄 동작을 놓습니다. 그 동작이 이 영역의 solid 버튼 하나이고, 지우기처럼 되돌릴 수 없으면 `accent="error"`입니다. 고르기 전에는 solid 버튼이 없습니다.

행 자체는 Tab 정지가 아닙니다. 행을 눌러 열리는 표라면 같은 일을 칸 안의 링크나 버튼으로도 해야 키보드가 닿습니다.

## 세 가지 상태

로딩, 빈 목록, 오류는 서로 다른 상태이고 각각 다른 부품을 씁니다.

- **로딩**: 값이 없는 `Progress`가 맥동하는 미정 진행을 보입니다. 이름(`aria-label`이나 `aria-labelledby`)이 필수입니다. 막대는 눈에만 보이므로 시작할 때 `announce`로도 한 번 알립니다. 위 코드는 `status`가 `loading`이 될 때 부릅니다.
- **빈 목록**: 걸러낸 결과가 없을 때는 머리를 그대로 두고 한 칸을 가로지르는 셀에 `EmptyState`를 `size="sm"`로 놓습니다. 머리를 남길지 지울지는 선택이고, 위 코드는 남깁니다. 열의 이름이 남아야 무엇이 없는지가 읽히기 때문입니다. 다음 행동은 하나이고(`Clear filters`), 데이터 자체가 처음부터 없을 때는 그 행동이 "새로 만들기"가 됩니다.
- **오류**: 불러오지 못한 것은 비어 있는 것이 아닙니다. 패널 안에 [Notice](../molecules/notice.md) `tone="error"`로 한 문장을 쓰고 끝 칸의 `action`에 다시 시도 버튼을 둡니다. Notice는 `error`일 때 스스로 `role="alert"`라서 따로 알리지 않습니다.

## 행 동작

행의 동작은 `IconButton`이고 이름(`aria-label`이나 `aria-labelledby`)이 필수입니다. 어느 행인지 알 수 있도록 이름에 행의 이름을 넣습니다. 되돌릴 수 없는 삭제는 [Dialog](../components/dialog.md)를 `role="alertdialog"`로 열어 확인합니다. `dismissable={false}`와 `keyboardDismissDisabled`를 함께 주어 선택 없이 닫히지 않게 하고, 한 행의 삭제와 일괄 삭제가 같은 대화상자를 씁니다.

삭제가 서버에 요청하는 일이라 실패할 수 있으면 [ConfirmDialog](../molecules/confirm-dialog.md)가 같은 일을 덜어 줍니다. 위 `Dialog` 짜임에서 앱이 직접 쥐던 것, 곧 취소와 확인 두 버튼과 기다리는 동안의 잠금과 실패한 한 줄을 부품이 갖고 있습니다. `tone="danger"`는 `alertdialog`가 되어 처음 포커스가 취소 버튼에 놓이므로 Enter 한 번으로 지워지지 않습니다. `onConfirm`이 돌려준 promise가 끝날 때까지 확인 버튼은 `loading`이고 바깥 누르기와 Escape로는 닫히지 않으며, promise가 거부되면 대화상자가 열린 채 오류 줄이 나타나 다시 시도할 수 있습니다. 여는 단추는 `trigger`로 건네며, 아래 예는 한 행의 삭제입니다. 선택 도구 띠의 일괄 삭제는 제목에 개수를 담은 별도의 `ConfirmDialog`를 씁니다.

```tsx
import { ConfirmDialog, Dialog, Icon, IconButton } from "@studio-baeks/paper-ui";

export function DeleteJob({ file, remove }: { file: string; remove: () => Promise<void> }) {
  return (
    <ConfirmDialog
      tone="danger"
      title={`Delete ${file}?`}
      description="This cannot be undone."
      confirmLabel="Delete"
      onConfirm={remove}
      trigger={
        <IconButton as={Dialog.Trigger} size="xs" variant="ghost" shape="rounded" aria-label={`Delete ${file}`}>
          <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></Icon>
        </IconButton>
      }
    />
  );
}
```

## 쪽 나누기

쪽 수를 아는 목록은 표 아래에 [Pager](../molecules/pager.md)를 둡니다. `flush`인 `Panel` 안에서는 몸통에 안쪽 여백이 없으므로 Pager를 `Box`의 `padding`으로 감쌉니다. Table은 쪽 나누기를 하지 않으니, 지금 쪽의 줄을 자르는 일은 앱이 하고 Pager는 쪽 번호와 `onPageChange`만 다룹니다. 아래 코드는 `page`를 앱이 쥐는 제어 방식입니다. 걸러내기로 줄이 줄어 쪽 수가 달라지면 쪽 수 밖의 `page`는 목록 안으로 당겨 읽히지만, 새 걸러내기를 시작할 때 첫 쪽으로 돌려 놓는 것은 앱의 선택입니다.

```tsx
import { useState, type ReactNode } from "react";
import { Box, Pager } from "@studio-baeks/paper-ui";

const PAGE_SIZE = 10;

export function Paged<T>({ rows, children }: { rows: T[]; children: (visible: T[]) => ReactNode }) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  return (
    <>
      {children(rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE))}
      <Box padding="md">
        <Pager pages={pages} page={current} onPageChange={setPage} />
      </Box>
    </>
  );
}
```

번호는 자리 수가 정해진 창이라 쪽을 넘겨도 줄 폭이 변하지 않고, 쪽 수가 아주 많아도 이웃 쪽으로만 건너뜁니다. 멀리 있는 쪽으로 바로 뛰려면 위의 걸러내기 줄이나 정렬을 함께 둡니다. "몇 개씩 볼지" 고르는 Select와 "41–50 / 400" 같은 글은 앱이 곁에 놓습니다. 좁은 화면에서는 `siblings`를 0으로 주어 줄을 줄입니다([Pager](../molecules/pager.md#번호-창)). 쪽을 넘긴 뒤 바뀐 내용을 읽어 주는 글은 Pager가 말하지 않으므로, 필요하면 위의 `announce`를 부릅니다.

## 좁은 화면

표는 상자보다 좁아지면 상자 안에서 옆으로 스크롤하고, 넘칠 때만 키보드가 닿는 탭 정지가 됩니다. 중요하지 않은 열은 머리와 칸 모두에 `hideBelow`를 주어 그 breakpoint보다 좁은 창에서 뺍니다. 위 코드는 상태 열이 그렇습니다. 긴 글은 칸에 `truncate`를 주어 한 줄로 자르고, 그 열의 머리에 `minWidth`나 `maxWidth`로 하한이나 폭을 줍니다. 잘린 글의 전문은 앱이 `title` 등으로 알립니다([Table](../components/table.md#줄임과-좁은-화면)). 좁은 화면에 카드 목록을 보이는 일은 앱의 몫입니다.

## 한계

수천 줄을 그리는 가상 스크롤과 끝없이 이어 읽는 목록은 패키지 밖입니다. Table은 줄을 모두 DOM에 둡니다. 머리를 고정하려면 `stickyHeader`와 `maxHeight`를 함께 줍니다.

## 점검

- 정렬 상태를 앱이 쥐고 있고, `sort`와 `onSort`를 머리마다 이었는가
- 숫자 열의 머리와 칸 모두에 `numeric`을 주었는가
- 선택 칸의 Checkbox마다 이름이 있고, 일괄 동작이 영역의 solid 버튼 하나인가
- 로딩 · 빈 목록 · 오류에 각각 알맞은 부품을 썼고, 로딩은 `announce`로도 알렸는가
- 행 동작은 `IconButton`에 `aria-label`을 주었고, 삭제는 `alertdialog`로 확인하는가
- 쪽으로 나눈 목록이면 표 아래에 `Pager`를 두었고, 쪽을 자르는 일과 `page` 상태를 앱이 쥐는가
- 좁은 화면에서 뺄 열에 `hideBelow`를 머리와 칸 모두에 주었는가
