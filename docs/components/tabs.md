# Tabs

Tabs는 탭 줄과 그 아래 패널입니다. 줄 위의 탭을 하나 고르면 같은 이름의 패널이 보입니다. 진짜 `tablist`라서 [SegmentControl](../atoms/README.md)(라디오 묶음)과 다릅니다 — 보기를 바꾸는 값이면 SegmentControl, 아래 내용 한 덩어리를 바꾸는 탭이면 Tabs입니다. 스크롤하는 탭 줄, 닫거나 끄는 탭, 세로 탭, 라우터 연동은 없습니다.

| 부품 | 하는 일 | 주요 prop |
| --- | --- | --- |
| `Tabs` | 선택한 값을 쥔 뿌리 | value · defaultValue · onValueChange · variant · size · activation |
| `Tabs.List` | 탭 줄. `role="tablist"` | `aria-label` 또는 `aria-labelledby` 필수 |
| `Tabs.Tab` | 탭 하나. `role="tab"` | value · disabled · icon · count |
| `Tabs.Panel` | 탭 하나의 패널. `role="tabpanel"` | value |

| prop | 값 | 기본값 |
| --- | --- | --- |
| `value` · `defaultValue` · `onValueChange` | 선택한 탭의 `value`. 제어와 비제어 모두 | 비제어, 고른 탭 없음 |
| `variant` | `underline` · `pill` | `underline` |
| `size` | `xs` · `sm` · `md` · `lg` · `xl` (컨트롤 크기) | `md` |
| `activation` | `automatic` · `manual` | `automatic` |

```tsx
import { Icon, Tabs, Text } from "@studio-baeks/paper-ui";

export function Project() {
  return (
    <Tabs defaultValue="overview">
      <Tabs.List aria-label="Project">
        <Tabs.Tab value="overview" icon={<Icon><path d="M4 11 12 4l8 7v9H4z" /></Icon>}>Overview</Tabs.Tab>
        <Tabs.Tab value="files" count={12}>Files</Tabs.Tab>
        <Tabs.Tab value="history" disabled>History</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="overview"><Text>A summary of the project.</Text></Tabs.Panel>
      <Tabs.Panel value="files"><Text>The list of files.</Text></Tabs.Panel>
      <Tabs.Panel value="history"><Text>The change history.</Text></Tabs.Panel>
    </Tabs>
  );
}
```

## 역할

[contract:components.tabs.roles]: #
`Tabs.List`는 이름을 받는 `role="tablist"`이고, 이름이 없으면 타입이 막습니다. 탭은 `role="tab"`이며 고른 탭만 `aria-selected="true"`입니다. 줄은 Tab 정지가 하나입니다 — 고른 탭만 `tabindex="0"`이고(고른 탭이 없거나 `value`가 어느 탭과도 맞지 않거나 고른 탭이 `disabled`이면 첫 번째 쓸 수 있는 탭이 대신 받습니다) 나머지는 `-1`입니다. 패널은 `role="tabpanel"`이고 `tabindex="0"`이라서, 줄에서 Tab을 누르면 고른 패널로 들어갑니다. `ref`와 네이티브 attribute는 `Tabs`의 `<div>`, `Tabs.List`의 `<div>`, `Tabs.Tab`의 `<button>`, `Tabs.Panel`의 `<div>`로 각각 가고, `className` · `data-testid`는 그 부품의 보이는 상자로 갑니다. 고른 탭이 없으면 패널도 보이지 않으니 `defaultValue`나 `value`를 줍니다. 자동 활성화에서는 고른 탭이 없을 때 줄에 처음 Tab으로 들어가면 첫 탭이 포커스를 받으면서 스스로 선택됩니다.

## 이음

[contract:components.tabs.ids]: #
탭과 패널은 `Tabs`가 `useId`로 만든 하나의 접두어와 `value`로 이어집니다. 탭은 `aria-controls`로 패널을, 패널은 `aria-labelledby`로 탭을 가리키고, 고르지 않은 패널은 `hidden`이라 접근성 트리와 탭 순서에서 빠지지만 DOM에는 남습니다. 한 화면의 `Tabs` 둘이 같은 `value`를 써도 id가 만나지 않습니다. `value`에 공백이나 한글이 있어도 id는 그대로 쓸 수 있게 인코딩됩니다. `id`는 덮어쓸 수 없습니다 — 이음이 깨지기 때문입니다.

## 키보드

[contract:components.tabs.keyboard]: #
줄 안에서는 왼쪽·오른쪽 화살표가 이전·다음 탭으로, Home이 처음 탭으로, End가 마지막 탭으로 포커스를 옮깁니다. `dir="rtl"` 아래에서는 화살표가 거울처럼 뒤집힙니다. `disabled` 탭은 건너뜁니다 — 포커스도 받지 않고 선택도 되지 않습니다. 끝에서 돌아 나가지 않고 멈춥니다. 방향 키 처리는 [RovingFocus](../primitives/focus.md)의 것입니다.

## 선택

[contract:components.tabs.activation]: #
`activation="automatic"`(기본)에서는 포커스가 탭에 닿는 순간 그 탭이 선택되어 `onValueChange`가 불립니다. 화살표로 옮길 때도 마찬가지입니다. `manual`에서는 화살표가 포커스만 옮기고, Enter · Space나 누르기가 선택합니다 — 패널을 여는 데 비용이 드는 탭에 씁니다. 어느 쪽이든 이미 고른 탭을 다시 눌러도 선택이 풀리지 않습니다. `value`를 주면 앱이 쥐고, 부품은 `onValueChange`로 바꾸자고 요청만 합니다.

## 모습

[contract:components.tabs.paint]: #
`variant="underline"`(기본)은 [SegmentControl](../atoms/README.md)의 `underline`과 같은 클래스를 씁니다. 줄은 놓인 자리의 폭을 모두 쓰고(`pill`은 탭의 폭만큼만 서고), 그 아래에 `border.base` 선 한 줄이 깔리고, 고른 탭 아래로 `ink.primary` 막대(`stroke.emphasis`)가 미끄러집니다. `variant="pill"`은 SegmentControl의 `outline`과 같은 클래스를 씁니다 — 입력 틀과 같은 흰 틀을 `border.base` 나눔선이 가르고, 고른 탭만 `control.chosen` 면에 `ink.primary` 글자를 입습니다(앞 체크는 없습니다). 현재 탭은 어느 쪽에서도 검은 면이 아닙니다. `track`에 해당하는 모습은 없습니다 — 홈 위로 칸이 미끄러지는 모습은 떠 있는 SegmentControl의 것입니다. `size`는 컨트롤 크기이고 높이는 SegmentControl의 같은 크기와 같습니다. 패널은 줄과 `md` 간격을 두고 시작합니다. `icon`은 글자 앞에, `count`는 글자 뒤에 작은 Badge로 앉습니다.
