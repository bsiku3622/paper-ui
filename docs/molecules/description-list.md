# DescriptionList

DescriptionList는 이름과 값을 짝지어 읽기만 하는 기록입니다. 상세 패널, 사실 목록, 메타데이터처럼 손으로 지어 온 키-값 줄을 대신합니다. 레이아웃과 배선만 하고 자기 모습은 없습니다 — 글자는 `Text`가, 줄은 `lineRule`이 그립니다.

## 언제 쓰는가

- 하나의 큰 수치를 머리말처럼 보이려면 Stat입니다. DescriptionList는 하나의 기록을 이루는 여러 사실입니다.
- 같은 모양으로 되풀이되어 서로 견주어 읽는 줄이면 [Table](../components/table.md)입니다. DescriptionList의 줄은 서로 다른 이름을 가집니다.
- 값을 고치게 하려면 `FormField`와 입력 Atom입니다. DescriptionList는 읽기 전용입니다.

## prop

DescriptionList

| prop | 값 | 기본값 |
| --- | --- | --- |
| `layout` | `rows` · `grid` (`DESCRIPTION_LAYOUTS`) | `rows` |
| `dividers` | 줄 사이의 가는 선. `rows`에서만 쓰입니다 | `true` |
| `labelWidth` | `rows`의 이름 칸 너비. `Dimension` | `sm` (108) |
| `min` | `grid`에서 칸이 가질 수 있는 가장 좁은 너비. `Dimension` | `md` (160) |
| `children` | `DescriptionList.Item`들 | |
| `className` · `data-testid` | 눈에 보이는 상자(뿌리 `dl`)로 | 없음 |

DescriptionList.Item

| prop | 값 | 기본값 |
| --- | --- | --- |
| `label` | 이름 | |
| `children` | 값 | |
| `mono` | 값을 mono 서체로 | `false` |
| `numeric` | 값의 숫자를 같은 너비(tabular)로 | `false` |
| `truncate` | 값을 한 줄로 줄이고 `…`을 붙입니다 | `false` |
| `className` · `data-testid` | 눈에 보이는 상자(`div`)로 | 없음 |

항목을 배열로 받는 `items` prop은 없습니다. 같은 것을 말하는 길이 둘이 되기 때문에 하위 부품으로만 씁니다.

```tsx
import { DescriptionList, Panel } from "@studio-baeks/paper-ui";

export function Details() {
  return (
    <Panel title="상세">
      <DescriptionList>
        <DescriptionList.Item label="이름">분기 보고서</DescriptionList.Item>
        <DescriptionList.Item label="식별자" mono truncate>3f9a62c1-7be4-4c10-9d15-0a2b8e4cf7d1</DescriptionList.Item>
        <DescriptionList.Item label="크기" numeric>2,481 KB</DescriptionList.Item>
      </DescriptionList>
    </Panel>
  );
}
```

## 모습

[contract:molecules.description-list.layouts]: #
`rows`는 `labelWidth`만큼의 이름 칸과 나머지 값 칸으로 줄을 나누고, 줄 사이에 `border.base` 선을 긋되 마지막 줄 뒤에는 긋지 않습니다(`dividers={false}`면 선이 없고 간격만 남습니다). `grid`는 `min` 이상의 칸을 가능한 만큼 늘어놓고 칸마다 이름 위에 값을 두며 선이 없습니다. `dividers`와 `labelWidth`는 `rows`에서만, `min`은 `grid`에서만 쓰이고 다른 배치에서는 무시됩니다.

[contract:molecules.description-list.label-ink]: #
이름은 `body` 글자에 `ink.secondary`이고 값은 `body` 글자에 기본 잉크입니다. 이름은 읽어야 쓸 수 있는 글이라 tertiary를 쓰지 않습니다.

[contract:molecules.description-list.truncate]: #
`truncate`인 값은 한 줄로 줄어들고, 목록의 너비를 밀어내지 않습니다. 값이 문자열이면 전체 글이 `title` 속성에 남습니다. 문자열이 아닌 값(노드)에는 `title`을 달지 않으므로 필요하면 그 노드가 스스로 이름을 가집니다.

[contract:molecules.description-list.targets]: #
ref와 native 속성(`id` · `lang` · `aria-*` 등)은 DescriptionList에서는 `dl`로, Item에서는 `div`로 가고, `className`과 `data-testid`도 같은 요소로 갑니다. 각 요소가 눈에 보이는 상자이면서 뜻을 가진 요소입니다.

## 접근성

[contract:molecules.description-list.semantics]: #
`dl` 안에 `div`로 묶은 `dt`와 `dd`입니다. HTML이 허락하는 구조라 보조 기술이 이름과 값의 짝을 그대로 읽습니다. 줄 사이의 선은 요소가 아니라 CSS 선이라 접근성 트리에 나타나지 않습니다. 키보드로 닿는 곳은 없습니다(읽기 전용). 값 안에 링크나 버튼을 넣으면 그것은 평범한 컨트롤로 탭 순서에 듭니다.

## 넣지 않은 것

`items` 배열 API, 복사 버튼, 고칠 수 있는 값, 흐린(tertiary) 이름은 넣지 않았습니다.
