# Panel

Panel은 제목 줄과 몸통을 가진 카드입니다. 페이지의 첫 면, 곧 바탕 위에 처음 놓이는 면이라 `raised` 면에 `md` 모서리로 서고, 한 가지 일(온도, 카메라, 기록)을 한 칸에 담습니다. 탭, 아래 줄(footer), 높이를 채우는 모드는 없습니다. 높이를 채우는 일은 앱이 `className`으로 합니다.

| prop | 값 | 기본값 |
| --- | --- | --- |
| `title` | 제목. 패널의 이름이 됩니다 | 없음 |
| `titleAs` | 제목의 요소 — `h2` · `h3` · `h4` · `h5` · `h6` · `p` · `div` | `h2` |
| `icon` | 제목 앞의 그림(`ink.secondary`) | 없음 |
| `actions` | 제목 줄의 끝에 놓는 것 | 없음 |
| `collapsible` · `open` · `defaultOpen` · `onOpenChange` | 접기. `Sidebar.Group`과 같은 모양. `title` 필수 | 접을 수 없음, 열림 |
| `flush` | 몸통의 안쪽 여백을 없앱니다 | 아님 |
| `shadow` · `border` | Surface로 그대로 건넵니다 | 둘 다 없음 |

```tsx
import { Badge, Button, Icon, Panel, Table } from "@studio-baeks/paper-ui";

export function Temperatures() {
  return (
    <Panel
      title="Temperatures"
      icon={<Icon><path d="M14 14.8V4a2 2 0 1 0-4 0v10.8a4 4 0 1 0 4 0z" /></Icon>}
      actions={<Button size="sm" variant="ghost">Presets</Button>}
      collapsible
      flush
    >
      <Table aria-label="Temperatures">
        <Table.Head>
          <Table.Row>
            <Table.Header>Name</Table.Header>
            <Table.Header numeric>Current</Table.Header>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          <Table.Row>
            <Table.Header scope="row">Hotend</Table.Header>
            <Table.Cell numeric>215.4°C <Badge size="xs">heating</Badge></Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
    </Panel>
  );
}
```

## 구조

[contract:components.panel.anatomy]: #
뿌리는 `<section>`이고 제목이 그 이름(`aria-labelledby`)입니다. 제목은 `titleAs`가 정하는 요소이고 기본은 `h2`입니다 — 페이지 제목이 `h1`일 때 그 아래 첫 단계이기 때문입니다. 패널이 다른 패널이나 한 단계 아래 제목 속에 놓이면 `titleAs`로 맞춥니다. 제목도 `actions`도 없으면 제목 줄이 아예 없고 몸통만 남습니다. 그때는 `aria-label`로 이름을 줍니다. `icon`은 제목 앞, `actions`는 줄의 끝에 앉습니다.

[contract:components.panel.surface]: #
면은 `fill="raised"`, `radius="md"`인 Surface이고 안쪽 내용은 모서리에서 잘립니다. `shadow`와 `border`는 Surface로 그대로 갑니다. 둘 다 기본은 없습니다 — 다크에서는 raised 면이 면만으로 서고, 라이트에서 그림자나 테가 필요한 앱이 줍니다. `ref` · 네이티브 attribute · `className` · `style` · `data-testid`는 모두 `<section>`으로 갑니다.

[contract:components.panel.forced-colors]: #
forced colors에서는 raised 면과 그림자가 사라지므로, `border`를 주지 않은 Panel도 1px 실선 테두리(CanvasText)로 가장자리를 남깁니다. `border`를 준 Panel은 그 테를 그대로 씁니다.

## 제목 줄

[contract:components.panel.header]: #
제목 줄은 컨트롤 `sm`의 높이에 위아래 `sm`를 더한 높이(52) 이상이고, 좌우 여백은 `lg`(16)입니다. 제목은 `subheading` 역할이고 한 줄로 줄어듭니다. 줄 끝의 `actions`는 모자라면 제목 아래로 감깁니다. 몸통이 보이는 동안에만 `border.base` 선 한 줄이 제목 줄 아래에 놓이고, 접히면 선도 사라집니다. md 아래 좁은 창에서는 감긴 줄에도 같은 숨이 있도록 위아래 여백이 `sm`으로 커집니다.

## 접기

[contract:components.panel.fold]: #
`collapsible`을 주면 제목 줄 끝에 작은(xs) ghost 아이콘 버튼이 붙어 몸통을 접습니다. `Sidebar.Group`과 같은 버튼입니다 — 이름은 제목(`aria-labelledby`)이고, `aria-expanded`와 `aria-controls`로 몸통에 이어지며, 화살표는 접히면 끝 쪽(RTL에서는 반대)으로 돕니다. 제목이 꼭 있어야 하고, 없으면 개발 중에 오류를 냅니다. `open` · `defaultOpen`(기본 열림) · `onOpenChange`로 제어와 비제어 모두 씁니다. 접힌 몸통은 `hidden`이라 탭 순서와 접근성 트리에서 빠지지만 DOM에는 남아, 안의 상태(스크롤, 입력값, 영상)가 유지됩니다. 접은 상태를 기억하는 일은 앱의 것입니다 — `onOpenChange`를 받아 저장하고 `defaultOpen`이나 `open`으로 돌려주면 됩니다.

## 몸통

[contract:components.panel.body]: #
몸통은 제목 줄과 같은 안쪽 여백(`lg`)을 두르고, 자식 사이는 `lg`만큼 벌어진 세로 줄입니다. `flush`를 주면 여백도 간격도 없이 자식이 가장자리까지 닿습니다. 표, 목록, 사진처럼 끝에서 끝까지 가는 내용에 씁니다.

[contract:components.panel.flush]: #
`flush` 몸통은 [Table](table.md)이 읽는 바깥 여백 변수(`inset`이 쥐는 그 변수)를 패널의 안쪽 여백(`lg`)으로 쥡니다. 그래서 `flush` 패널 안의 `Table`은 `inset` 없이도 첫 칸과 마지막 칸의 글자가 제목 줄의 글자와 같은 선에 섭니다. 표의 줄은 가장자리까지 가고 글자만 제목에 맞습니다.
