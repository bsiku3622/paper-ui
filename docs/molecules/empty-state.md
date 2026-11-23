# EmptyState

EmptyState는 목록 · 패널 · 화면에 보여 줄 것이 없을 때 대신 놓는 안내입니다. 그림, 제목, 설명, 행동 하나가 가운데에 모이고, 손으로 지어 온 빈 화면을 대신합니다. 레이아웃과 배선만 하고 자기 모습은 없습니다.

## 언제 쓰는가

- 일어난 일을 알리는 말은 [Notice](notice.md)입니다. EmptyState는 비어 있다는 상태를 보여 줄 뿐 사건이 아닙니다.
- 로딩 중이거나 오류가 난 것은 비어 있는 것이 아니므로 `Spinner` · `Progress` · Notice를 씁니다.
- 표에는 비었을 때의 자리가 따로 없습니다. 아래 예처럼 한 칸을 가로지르는 셀에 `size="sm"`로 놓습니다.

## prop

| prop | 값 | 기본값 |
| --- | --- | --- |
| `title` | 제목. 필수 | — |
| `description` | 제목 아래의 설명 | 없음 |
| `icon` | 제목 위의 그림. `<Icon>`을 줍니다 | 없음 |
| `action` | 맨 아래의 행동. `<Button>` 하나 | 없음 |
| `size` | `sm` · `md` (`EMPTY_STATE_SIZES`) | `md` |
| `titleAs` | 제목의 요소 — `h2` · `h3` · `h4` · `h5` · `h6` · `p` · `div` | `p` |
| `className` · `data-testid` | 눈에 보이는 상자(뿌리)로 | 없음 |

```tsx
import { Button, EmptyState, Icon, Panel } from "@studio-baeks/paper-ui";

export function Drafts({ create }: { create: () => void }) {
  return (
    <Panel title="Drafts">
      <EmptyState
        icon={<Icon><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5" /></Icon>}
        title="No drafts yet"
        description="A draft you start shows up here until you publish it."
        action={<Button size="sm" onClick={create}>New draft</Button>}
      />
    </Panel>
  );
}
```

## 모습

[contract:molecules.empty-state.paint]: #
면도 선도 그림자도 없습니다. 글자색은 `Text`와 `Icon`의 ink에서만 오고, 이 부품이 색을 새로 정하지 않습니다.

## 크기

[contract:molecules.empty-state.sizes]: #
크기는 둘뿐입니다. `md`는 가운데 모아 놓고 위아래 `xl` 여백, 사이 간격 `sm`이며, 그림은 `subheading` 크기, 제목은 `subheading`, 설명은 `body`이고 그림과 설명은 `ink.secondary`입니다. `sm`은 패널의 몸통이나 표의 셀 안에 한 줄로 들어가는 용도라 여백 `md`, 간격 `xs`이고, 그림과 제목과 설명이 모두 `caption`(제목은 strong)이며 모두 `ink.secondary`입니다. 사용자가 화면을 이해하려고 읽는 글이라 어느 크기에서도 tertiary 글자색은 쓰지 않습니다.

패널 안에서는 위의 예와 같고, 표 안에서는 셀 하나를 열 전체로 펴서 놓습니다.

```tsx
import { EmptyState, Table } from "@studio-baeks/paper-ui";

export function Entries() {
  return (
    <Table aria-label="Entries">
      <Table.Head>
        <Table.Row>
          <Table.Header>Name</Table.Header>
          <Table.Header>State</Table.Header>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        <Table.Row>
          <Table.Cell colSpan={2}>
            <EmptyState size="sm" title="No entries" description="Nothing matches this filter." />
          </Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  );
}
```

[contract:molecules.empty-state.slots]: #
`icon` · `description` · `action`은 주어진 것만 그려지고, 순서는 그림, 제목, 설명, 행동입니다. 그림 칸은 보조 기술에서 숨고, 그 안의 `Icon`은 크기를 따로 받지 않으면 크기에 맞는 그림 크기로 그려집니다. `action`은 평범한 `Button`이라 탭 순서에 듭니다.

[contract:molecules.empty-state.targets]: #
ref와 native 속성(`id` · `lang` · `aria-*` 등)은 뿌리 `div`로 가고, `className`과 `data-testid`도 같은 뿌리로 갑니다. 뿌리가 눈에 보이는 상자이면서 뜻을 가진 요소입니다.

## 접근성

[contract:molecules.empty-state.semantics]: #
EmptyState는 role도 live 영역도 갖지 않습니다. 비어 있는 것은 사건이 아니라 상태이기 때문입니다. 제목은 기본으로 `p`라 제목 단계를 새로 만들지 않고, 제목 단계가 필요한 앱이 `titleAs`로 `h2`~`h6`을 직접 고릅니다. 그림은 장식이라 숨깁니다.

검색이나 걸러내기 끝에 목록이 비게 되는 경우, 그 결과를 알리는 일은 앱의 몫입니다. 목록을 `role="status"`로 감싸거나 `announce()`를 부릅니다.

## 넣지 않은 것

삽화 칸, 표의 빈 자리 슬롯, live 동작은 넣지 않았습니다.
