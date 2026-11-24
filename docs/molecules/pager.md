# Pager

Pager는 긴 목록이나 표를 쪽으로 나눌 때 쓰는 쪽 이동입니다. 이전, 쪽 번호, 다음이 한 줄에 서고, 번호는 자리 수가 정해진 창으로 보여 줍니다. 레이아웃과 배선만 하고 자기 모습은 없습니다 — 버튼은 `Button`과 `IconButton`이 그립니다.

## 언제 쓰는가

- 쪽 수를 아는 목록의 쪽 이동입니다. 끝없이 이어 읽는 목록(무한 스크롤)이나 "더 보기" 버튼은 이 부품의 일이 아닙니다.
- 쪽 수가 아주 많아도 이웃 쪽으로만 건너뜁니다. 멀리 있는 쪽으로 바로 뛰려면 검색이나 필터를 함께 둡니다.
- 몇 개씩 볼지 고르는 Select와 "41–50 / 400" 같은 글은 앱이 곁에 놓습니다.

## prop

| prop | 값 | 기본값 |
| --- | --- | --- |
| `pages` | 전체 쪽 수. 1 이상 | 필수 |
| `page` | 지금 쪽(1부터). 주면 제어됩니다 | 없음 |
| `defaultPage` | 비제어일 때 처음 서는 쪽 | `1` |
| `onPageChange` | 쪽이 바뀔 때 새 쪽을 받습니다 | 없음 |
| `siblings` | 지금 쪽 양옆에 늘 보이는 쪽 수 | `1` |
| `boundary` | 양 끝에 늘 보이는 쪽 수 | `1` |
| `size` | `CONTROL_SIZES`의 하나 | `sm` |
| `shape` | `CONTROL_SHAPES`의 하나 | `rounded` |
| `as` | 쪽 링크가 될 요소나 라우터의 Link. `linkProps`를 주면 기본은 `a` | 없음 |
| `linkProps` | 쪽 번호를 받아 그 링크의 prop을 돌려주는 함수 | 없음 |
| `label` | nav의 이름 | 언어 목록의 `pagerLabel` |
| `previousLabel` · `nextLabel` | 이전 · 다음 버튼의 이름 | 언어 목록의 `pagerPrevious` · `pagerNext` |
| `pageLabel` | 쪽 번호를 받아 그 쪽 버튼의 이름을 돌려주는 함수 | 언어 목록의 `pagerPage` |
| `className` · `data-testid` | 눈에 보이는 상자(nav)로 | 없음 |

`size`와 `shape`는 컨트롤의 사다리와 모서리를 그대로 씁니다. 패널과 표 아래에 서는 부품이라 `shape` 기본은 `rounded`입니다.

## 번호 창

[contract:molecules.pager.window]: #
번호 창은 자리 수가 `2 * siblings + 2 * boundary + 3`으로 정해져 있어 쪽을 넘겨도 줄 폭이 변하지 않습니다. 쪽 수가 그 자리 수 이하이면 모든 쪽이 보입니다. 그보다 길면 양 끝 `boundary`개, 지금 쪽과 양옆 `siblings`개가 보이고, 사이가 두 쪽 이상 비면 줄임표 한 칸으로 접힙니다. 한 쪽만 비는 자리는 줄임표 대신 그 쪽의 번호가 놓입니다. 지금 쪽과 양 끝은 늘 보입니다.

기본값(`siblings` 1, `boundary` 1)에서 쪽 수가 40일 때의 창은 이렇습니다.

| 지금 쪽 | 창 |
| --- | --- |
| 1 | 1 2 3 4 5 … 40 |
| 5 | 1 … 4 5 6 … 40 |
| 20 | 1 … 19 20 21 … 40 |
| 36 | 1 … 35 36 37 … 40 |
| 40 | 1 … 36 37 38 39 40 |

창은 앱이 고릅니다. 좁은 화면에서 줄이 넘치면 `siblings`를 줄이거나 `size`를 낮춥니다. 기본 창은 `sm`에서 일곱 칸에 이전 · 다음을 더한 아홉 칸이라 폭 360 화면의 여백 안에는 들어가지 않습니다. 폰에서는 `siblings`를 0으로 줍니다. 다섯 칸에 이전 · 다음을 더한 일곱 칸이 360 폭 안에 들어가는 것을 브라우저에서 확인했습니다.

[contract:molecules.pager.nav]: #
Pager는 이름 있는 `nav`이고 안에 쪽마다 `li` 하나씩을 담은 `ol`이 있습니다. ref와 native 속성(`id` · `lang` · `aria-*` 등)은 `nav`로 가고, `className`과 `data-testid`도 같은 `nav`로 갑니다. 이전과 다음은 `IconButton`이고, 쪽 번호는 글자가 있는 `Button`이며 자리 폭은 `size`의 컨트롤 높이 이상으로 같아 숫자의 자릿수가 달라져도 틀이 흔들리지 않습니다. 이전과 다음의 화살표는 오른쪽에서 왼쪽으로 쓰는 문서에서 뒤집힙니다.

## 지금 쪽

[contract:molecules.pager.current]: #
지금 쪽만 `framed`이고 나머지는 `ghost`입니다. 지금 쪽에는 `aria-current="page"`가 달리고, 그런 쪽은 언제나 정확히 하나입니다. 쪽 수 밖의 `page`는 목록 안으로 당겨 읽습니다.

## 양 끝

[contract:molecules.pager.edges]: #
첫 쪽에서는 이전이, 마지막 쪽에서는 다음이 `disabled`가 되고 DOM에는 그대로 남습니다. 자리가 움직이지 않습니다. 링크 모드에서도 끝의 버튼은 링크가 아니라 `disabled` 버튼입니다.

## 값

[contract:molecules.pager.controlled]: #
`page`를 주면 제어됩니다. 쪽을 눌러도 Pager는 `onPageChange`만 부르고, 부모가 `page`를 바꿔야 움직입니다. `page` 없이 `defaultPage`만 주면 Pager가 스스로 쪽을 쥐고 눌릴 때마다 `onPageChange`를 부릅니다. 이미 서 있는 쪽을 누르면 아무것도 부르지 않습니다.

```tsx
import { Pager } from "@studio-baeks/paper-ui";
import { useState } from "react";

export function Results({ pages }: { pages: number }) {
  const [page, setPage] = useState(1);
  return <Pager pages={pages} page={page} onPageChange={setPage} />;
}
```

## 링크

[contract:molecules.pager.links]: #
`linkProps`를 주면 쪽 번호와 이전 · 다음이 진짜 링크가 됩니다. `linkProps(쪽)`이 돌려준 prop이 그 링크로 가고, 요소는 `as`(없으면 `a`)입니다. 라우터의 Link도 `as`로 건네고, 버튼 안에 링크를 넣거나 링크 안에 버튼을 넣지 않습니다. 링크도 눌리면 `onPageChange`를 부릅니다.

```tsx
import { Link } from "react-router-dom";
import { Pager } from "@studio-baeks/paper-ui";

export function Pages({ page, pages }: { page: number; pages: number }) {
  return <Pager pages={pages} page={page} as={Link} linkProps={(n) => ({ to: `?page=${n}` })} />;
}
```

## 표 아래에서

`flush`인 `Panel` 안의 `Table` 바로 아래에 놓습니다. flush 패널은 몸통에 안쪽 여백이 없으므로 Pager는 `Box`의 여백으로 감쌉니다.

```tsx
import { Box, Pager, Panel, Table } from "@studio-baeks/paper-ui";

export function Archive() {
  return (
    <Panel title="Archive" flush>
      <Table aria-label="Archive">
        <Table.Head>
          <Table.Row>
            <Table.Header>Name</Table.Header>
            <Table.Header numeric>Size</Table.Header>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          <Table.Row>
            <Table.Cell>Notes</Table.Cell>
            <Table.Cell numeric>12</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
      <Box padding="md">
        <Pager pages={40} defaultPage={3} />
      </Box>
    </Panel>
  );
}
```

## 접근성

[contract:molecules.pager.labels]: #
`nav`에 이름이 있고(`label`, 기본은 언어 목록의 `pagerLabel`), 이전과 다음은 `previousLabel`과 `nextLabel`로 이름을 가집니다. 쪽 번호 버튼은 보이는 글자가 번호만이라 모두 "3쪽"(영어는 "Page 3")처럼 쪽 이름이 붙고, `pageLabel`로 바꿉니다. 줄임표 칸은 `aria-hidden`이라 읽히지 않습니다.

| 요소 | 역할 | 이름 |
| --- | --- | --- |
| 뿌리 | `navigation` | `label` |
| 이전 · 다음 | `button`(링크 모드에서는 `link`) | `previousLabel` · `nextLabel` |
| 쪽 번호 | `button`(링크 모드에서는 `link`) | `pageLabel(쪽)` |
| 줄임표 | 없음, `aria-hidden` | 없음 |

키보드는 Tab으로 컨트롤을 차례로 지나고 Enter(링크는 Enter, 버튼은 Enter · Space)로 누릅니다. 방향키로 움직이는 줄이 아니라 평범한 탭 순서입니다. `disabled`인 끝은 순서에서 빠집니다. 쪽을 넘긴 뒤 바뀐 내용을 읽어 주는 글은 이 부품이 말하지 않으므로, 필요한 앱이 `aria-live`가 있는 글을 곁에 둡니다.

## 넣지 않은 것

처음 · 마지막으로 건너뛰는 버튼, 쪽당 개수를 고르는 Select, "41–50 / 400" 같은 글, URL과 쪽을 잇는 `usePage` 훅, 무한 스크롤은 넣지 않았습니다.
