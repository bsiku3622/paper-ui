# Stat

Stat은 이름표가 붙은 숫자 하나입니다. 이름(label) 아래에 값(value)이 있고, 단위(unit)와 덧붙이는 말(note)이 따라올 수 있습니다. 여러 개를 늘어놓는 것은 `Stat.Group`이 맡습니다. 배치와 배선만 하고 자기 모습은 없습니다 — 면도 선도 그림자도 없고, 글자는 `Text`의 역할이 그립니다.

## 언제 쓰는가

- 숫자가 곧 내용일 때 씁니다. 사용자가 그 숫자를 따로 읽고, 읽은 값으로 무언가를 정하는 자리입니다. 지금 읽히는 값(처리량 · 온도 · 남은 용량)이나 사용자가 처리해야 하는 개수(승인을 기다리는 요청)가 그렇습니다.
- 페이지 맨 위에 장식으로 깔아 두는 총계의 줄에는 쓰지 않습니다. 숫자 넷을 가로로 나열하고 사이에 세로선을 긋는 띠는 읽는 이에게 아무것도 알려주지 않으면서 화면을 채웁니다. Stat에는 그 띠가 없습니다. 값이 문장이나 표 안에서 읽히면 글이나 [Table](../components/table.md)의 칸이 맞습니다.
- 면이 필요하면 앱이 [Panel](../components/panel.md)이나 `Surface`에 넣습니다. 숫자마다 카드를 두르는 모양은 Stat의 일이 아니라 `Surface`를 숫자마다 쓰는 일입니다.
- 상태를 한 낱말로 붙이려면 [Badge](../atoms/README.md)입니다. 진행률은 [Progress](../atoms/README.md)입니다.

## prop

| prop | 값 | 기본값 |
| --- | --- | --- |
| `label` | 이름. 값이 무엇인지 말합니다 | 필수 |
| `value` | 값 | 필수 |
| `unit` | 값 뒤에 기준선을 맞춰 붙는 단위 | 없음 |
| `note` | 값 아래의 짧은 덧붙임 | 없음 |
| `tone` | `info` · `success` · `warning` · `error` — `note`의 글자색만 칠합니다. `note`가 있어야 합니다 | 없음 |
| `size` | `sm` · `md` · `lg` (`STAT_SIZES`) | `md` |
| `className` · `data-testid` | 뿌리로 | 없음 |

`Stat.Group`의 prop은 아래와 같습니다.

| prop | 값 | 기본값 |
| --- | --- | --- |
| `min` | 가장 좁은 칸의 너비(`DIMENSIONS`) | `md` |
| `gap` | 칸 사이(`SPACES`) | `lg` |
| `children` | `Stat`들 | 필수 |
| `className` · `data-testid` | 뿌리 `dl`로 | 없음 |

```tsx
import { Panel, Stat } from "@studio-baeks/paper-ui";

export function Link() {
  return (
    <Panel title="Connection">
      <Stat.Group>
        <Stat label="Throughput" value="12.4" unit="MB/s" note="+3% from last week" tone="success" />
        <Stat label="Latency" value="38" unit="ms" />
        <Stat label="Pending requests" value="7" note="2 older than a day" tone="warning" />
      </Stat.Group>
    </Panel>
  );
}
```

## 모습

[contract:molecules.stat.sizes]: #
값의 크기는 `size`가 글자 역할로 고릅니다. `sm`은 `heading`(20), `md`는 `title`(24), `lg`는 `display`(32)이고 기본은 `md`입니다. 역할은 모두 굵기 600이고 `numeric`이라 자릿수가 같은 폭으로 놓입니다. 단위는 `caption`의 `secondary`로 값 뒤에 기준선을 맞춥니다.

[contract:molecules.stat.label-ink]: #
이름은 `caption`의 `ink.secondary`입니다. tertiary는 쓰지 않습니다. 이름은 숫자가 무엇인지 알려 주는 글이라 읽혀야 합니다.

[contract:molecules.stat.tone-note]: #
`tone`은 `note`의 글자색만 칠합니다. 값과 이름은 칠하지 않습니다. 색이 뜻의 유일한 전달자가 되지 않도록 tone은 늘 글 위에 앉고, `note` 없이 `tone`만 주면 개발 중에 오류를 한 번 냅니다. `note`에 tone이 없으면 `secondary`입니다.

[contract:molecules.stat.surfaceless]: #
Stat은 면도 선도 그림자도 갖지 않고, 칸 사이에 구분선도 긋지 않습니다. 앱이 `Panel`이나 `Surface`에 넣어 면을 줍니다.

[contract:molecules.stat.group]: #
`Stat.Group`은 칸의 최소 너비 `min`을 지키는 자동 열(`auto-fit`)의 격자입니다. 넓은 곳에서는 한 줄에 놓이고, 좁아지면 칸이 줄을 바꿔 가로로 넘치지 않습니다. 칸 사이는 `gap`입니다.

[contract:molecules.stat.targets]: #
ref와 native 속성은 뿌리로 가고, `className`과 `data-testid`도 같은 뿌리로 갑니다. 뿌리가 눈에 보이는 상자이면서 뜻을 가진 요소입니다. `Stat.Group`에서는 뿌리가 `dl`입니다.

## 접근성

[contract:molecules.stat.semantics]: #
이름과 값은 설명 목록(description list)의 한 쌍입니다. `Stat` 하나만 놓으면 `dl` 안에 이름이 `dt`, 값과 단위와 덧붙임이 한 `dd`로 들어가 "12.4 MB/s, +3% from last week"처럼 한 번에 읽힙니다. `Stat.Group`은 그 자체가 `dl`이고, 그 안의 `Stat`은 `div` 하나에 `dt`와 `dd`를 담습니다. `Stat.Group`의 자식은 `Stat`이어야 하고, 사이에 감싸는 요소 없이 바로 그 아래에 놓습니다. 역할이나 키보드 동작은 따로 없는 글입니다.

## 넣지 않은 것

칸 사이의 구분선(격자가 줄을 바꾸면 선의 자리가 어색해집니다. 앱이 `Panel`에 붙여 놓습니다), 증감 화살표, 스파크라인, 대신 계산해 주는 증감, 카드 면, 불러오는 중의 뼈대는 넣지 않았습니다.
