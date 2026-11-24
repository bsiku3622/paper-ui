# Table

Table은 데이터 표 Component입니다. 네이티브 `<table>` 위에 서서 의미 구조와 `colSpan`, 열 폭 계산은 브라우저가 맡고, `Table.Head` · `Table.Body` · `Table.Row` · `Table.Header` · `Table.Cell`을 화면에 그려지는 구조 그대로 JSX에 놓습니다. `columns`와 `rows`를 받아 대신 짜 주는 도우미, 쪽 나누기, 선택 체크박스 열, 걸러내기는 없습니다 — 앱이 이 부품으로 조합합니다. 좁은 화면의 카드 목록도 앱의 일입니다. 열을 줄이는 `hideBelow`만 줍니다.

| 부품 | 요소 | 주요 prop | 기본값 |
| --- | --- | --- | --- |
| Table | 스크롤 상자 속 `<table>` | density · inset · stickyHeader · maxHeight | density regular |
| Table.Head · Table.Body | `<thead>` · `<tbody>` | 네이티브 attribute | — |
| Table.Row | `<tr>` | selected · hoverable | 둘 다 없음 |
| Table.Header | `<th>` | numeric · sort · onSort · scope · width · minWidth · maxWidth · hideBelow | scope col |
| Table.Cell | `<td>` | numeric · truncate · width · minWidth · maxWidth · hideBelow | — |

```tsx
import { Badge, Table } from "@studio-baeks/paper-ui";

export function History({ jobs }: { jobs: { id: string; file: string; started: string; time: string }[] }) {
  return (
    <Table aria-label="출력 기록" inset="lg">
      <Table.Head>
        <Table.Row>
          <Table.Header minWidth="md">파일</Table.Header>
          <Table.Header>결과</Table.Header>
          <Table.Header numeric>시작</Table.Header>
          <Table.Header numeric>출력 시간</Table.Header>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        {jobs.map((job) => (
          <Table.Row key={job.id}>
            <Table.Cell truncate>{job.file}</Table.Cell>
            <Table.Cell><Badge size="xs" accent="success" dot>완료</Badge></Table.Cell>
            <Table.Cell numeric>{job.started}</Table.Cell>
            <Table.Cell numeric>{job.time}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
}
```

## 구조

[contract:components.table.anatomy]: #
`Table.Head` · `Table.Body` · `Table.Row` · `Table.Header` · `Table.Cell`은 각각 `thead` · `tbody` · `tr` · `th` · `td`이고 네이티브 attribute를 그대로 받습니다. `Table.Header`의 `scope`는 `col`이 기본이고, 몸통 행 안에서 그 행의 이름이 되는 칸에는 `scope="row"`를 줍니다. 행 머리글은 머리 칸처럼 흐리지 않고 본문 글자색에 중간 굵기로 그려집니다. 표를 가리키는 이름은 `aria-label`이나 `aria-labelledby`로 앱이 줍니다. `<caption>`과 `<tfoot>` 부품은 아직 없습니다.

[contract:components.table.box]: #
`ref`와 네이티브 attribute(`id` · `aria-*` 등)는 `<table>`로 가고, `className` · `style` · `data-testid`는 눈에 보이는 상자, 곧 표를 감싸는 스크롤 상자로 갑니다([Atom의 계약](../atoms/README.md)과 같습니다).

## 모양

[contract:components.table.look]: #
머리 칸은 본문 크기에 중간 굵기, `ink.secondary` 글자색이고 줄바꿈하지 않습니다. 머리글은 읽어야 표를 쓸 수 있는 글자라, 물러나는 `ink.tertiary`를 쓰지 않습니다. 선은 `border.base` 한 줄이 머리 아래와 행 사이에만 있고 마지막 행 뒤에는 없습니다. 머리의 면, 줄무늬 행, 세로선은 없으며 칸은 세로 가운데에 맞춥니다. 글자는 본문 역할이고, 칸 좌우 여백은 `md`입니다.

[contract:components.table.numeric]: #
`numeric`을 `Table.Header`와 `Table.Cell`에 주면 그 칸은 끝에 맞추고, 숫자 폭을 같게(`tabular-nums`) 하며, 줄바꿈하지 않습니다. 열 하나를 이어서 맞추려면 머리와 칸 모두에 줍니다. 끝 맞춤이 아닌 다른 정렬 축은 일부러 없습니다.

## 여백

[contract:components.table.density]: #
`density`는 칸의 위아래 여백을 `compact`는 `xs`, `regular`는 `sm`, `comfortable`은 `md`로 정합니다. 본문 글자 한 줄의 행이 28 · 36 · 44 높이가 됩니다. 밀도는 컨트롤 `size`와 다른 축이라 Button의 크기와 짝지어 움직이지 않습니다. 어휘는 `/tokens`의 `DENSITIES`와 `Density`입니다.

[contract:components.table.inset]: #
행의 첫 칸과 마지막 칸은 바깥쪽 여백을 CSS 변수 하나에서 읽고, 변수가 없으면 `md`입니다. `inset`(간격 단계)을 주면 표가 그 변수를 쥡니다 — 표를 가장자리까지 채운 패널에 놓을 때 표 글자가 패널 안쪽 여백에 맞도록 `inset`에 그 단계를 줍니다. 변수는 표 밖에서도 정할 수 있어서, 같은 여백을 알리는 부모 부품이 이 변수를 쥐면 `inset` 없이도 맞습니다.

## 행

[contract:components.table.row]: #
`Table.Row`의 `selected`는 `aria-selected`를 알리고 선택 면(`interaction.selected`의 옅은 겹)을 칠합니다. 값을 아예 주지 않으면 `aria-selected`도 없고, `selected={false}`면 `aria-selected="false"`입니다. `hoverable`은 포인터가 올라간 행에 hover 겹을 깔고 포인터 커서를 줍니다. 행을 눌러 무언가 하는 표에만 줍니다. 행 자체는 Tab 정지가 아니므로 키보드로도 같은 일을 하려면 칸 안에 링크나 버튼을 두어야 합니다. `prefers-contrast: more`에서는 선택한 행이 `ink.primary` 선 하나로 둘러싸입니다. `tr`은 그림자를 받지 못해 칸마다 그리는데, 모든 칸이 위와 아래 선을 긋고 첫 칸은 시작 쪽, 마지막 칸은 끝 쪽 선만 더하므로 칸 사이에 구분선이 생기지 않고 오른쪽에서 왼쪽으로 쓰는 문서에서는 양 끝이 뒤집힙니다. 강제 색상에서는 선택한 행이 시스템 강조색으로 그려집니다.

## 정렬

[contract:components.table.sort]: #
`Table.Header`에 `onSort`를 주면 내용이 버튼이 되고 그 끝에 방향 화살표(`sort`가 `ascending`이면 위, `descending`이면 아래, 없거나 `none`이면 위아래)가 붙습니다. `<th>`의 `aria-sort`는 `sort`를 따르고 `sort`를 주지 않은 정렬 칸은 `none`입니다. 누르면 `onSort()`가 불릴 뿐이라 어느 방향으로 바꿀지는 앱이 정하고, `sort`를 바꿔 넘깁니다. 버튼의 이름은 열 이름이고, 현재 방향은 `aria-sort`가 읽어 줍니다. `onSort` 없이 `sort`만 주면 화살표와 `aria-sort`만 있고 버튼은 없습니다. 정렬 중인(`ascending` · `descending`) 열의 글자는 `onSort`가 있든 없든 `ink.primary`입니다.

```tsx
import { useState } from "react";
import { Table, type TableSort } from "@studio-baeks/paper-ui";

export function SortableHeader() {
  const [sort, setSort] = useState<TableSort>("descending");
  return (
    <Table aria-label="기록">
      <Table.Head>
        <Table.Row>
          <Table.Header numeric sort={sort} onSort={() => setSort(sort === "ascending" ? "descending" : "ascending")}>시작</Table.Header>
        </Table.Row>
      </Table.Head>
    </Table>
  );
}
```

## 줄임과 좁은 화면

[contract:components.table.truncate]: #
`Table.Cell`의 `truncate`는 칸의 글자를 한 줄로 자르고 줄임표를 붙입니다. 네이티브 표에서는 칸이 폭을 정해야 자를 수 있어서, 줄이는 칸의 열은 다른 열이 남긴 자리를 받습니다. 그 열의 하한이나 폭은 그 열의 머리에 `minWidth` · `width` · `maxWidth`(Box의 크기 이름이나 CSS 길이)로 줍니다. 열이 이 하한과 다른 열의 합보다 표가 좁아지면 표가 상자 안에서 옆으로 스크롤됩니다. 이런 제약 때문에 `layout` prop은 두지 않습니다. 잘린 글자의 전문은 앱이 `title` 등으로 알립니다.

[contract:components.table.overflow]: #
표가 상자보다 넓거나 `maxHeight`보다 길면 스크롤 상자가 옆으로 또는 위아래로 스크롤되고, 그럴 때만 키보드가 닿는 탭 정지가 되어 방향키로 움직입니다. 넘치지 않으면 탭 정지가 아닙니다. 키보드로 닿았을 때만 상자에 Paper의 포커스 링(포커스 색의 outline, forced colors에서는 `Highlight`)이 그려지고, 마우스로 누른 포커스에는 그려지지 않습니다. `Table.Header`와 `Table.Cell`은 `hideBelow`(breakpoint 이름)를 받아 그 창 폭보다 좁은 창에서 칸을 뺍니다. 한 열을 빼려면 머리와 칸 모두에 줍니다. 좁은 화면에 카드 목록을 보이는 일은 앱이 합니다.

[contract:components.table.scroll-region]: #
탭 정지가 된 상자는 표에 `aria-label`이나 `aria-labelledby`가 있을 때 같은 이름의 `region`이 됩니다. `aria-label`은 값 그대로, `aria-labelledby`는 같은 id를 가리킵니다. 표의 `aria-*` 이름은 `<table>`에도 그대로 남습니다. 표에 이름이 없으면 상자는 이름 없는 탭 정지로 남고 `role`도 붙지 않으니, 넘칠 수 있는 표에는 이름을 줍니다. 넘침을 재는 일은 [Scroll](../primitives/a11y.md#scroll)의 `useOverflowing`과 같습니다.

## 머리 고정

[contract:components.table.sticky]: #
`stickyHeader`는 머리 칸을 상자 위에 붙이고(`sticky` 층) 아래로 지나는 행을 `bg.raised` 면으로 가립니다. 붙는 기준은 스크롤 상자이므로 상자에 높이 상한이 있어야 합니다 — `maxHeight`(Box의 높이 이름이나 CSS 길이)를 함께 줍니다. 면이 `bg.raised`라서 표는 raised 면 위에 놓습니다.

```tsx
<Table aria-label="재고" stickyHeader maxHeight="md">
  {/* … */}
</Table>
```
