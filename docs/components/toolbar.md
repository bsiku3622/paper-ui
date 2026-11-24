# Toolbar

Toolbar는 같은 모양의 버튼을 묶음으로 늘어놓은 줄입니다. 버튼이 스무 개여도 Tab 정지는 하나이고, 줄 안에서는 방향키로 움직입니다. 켜고 끄는 버튼(굵게, 기울임)은 `selected`로 누름 상태를 갖습니다. 넘치는 버튼을 접어 두는 더보기 메뉴와 앱 셸 자리는 없습니다. 줄이 모자라면 감깁니다.

| 부품 | 하는 일 | 주요 prop |
| --- | --- | --- |
| `Toolbar` | `role="toolbar"`인 줄. 이름이 필요합니다 | `aria-label`(필수) · `orientation` · `size` |
| `Toolbar.Group` | 서로 가까운 버튼을 묶는 `role="group"` | `aria-label` |
| `Toolbar.Button` | 줄의 버튼. 글자 없이 `icon`만 주면 아이콘 버튼 | `icon` · `selected` · Button의 prop |
| `Toolbar.Divider` | 묶음 사이의 선. 줄을 가로지르는 방향으로 그어집니다 | Divider의 `level` |

| prop | 값 | 기본값 |
| --- | --- | --- |
| `orientation` | `horizontal` · `vertical` | `horizontal` |
| `size` | 모든 `Toolbar.Button`의 컨트롤 크기 | `sm` |
| `Toolbar.Button` `icon` | 글자 앞의 그림. 글자(`children`)가 없으면 아이콘 버튼이 되어 이름(`aria-label`이나 `aria-labelledby`)이 필수 | 없음 |
| `Toolbar.Button` `selected` | 누름 상태. 주면 `aria-pressed`가 달립니다 | 없음(누름 상태 없음) |
| `Toolbar.Button` `variant` · `shape` | Button과 같은 축 | `ghost` · `rounded` |

```tsx
import { Icon, Toolbar } from "@studio-baeks/paper-ui";
import { useState } from "react";

export function Format() {
  const [bold, setBold] = useState(false);
  return (
    <Toolbar aria-label="Formatting">
      <Toolbar.Group aria-label="History">
        <Toolbar.Button icon={<Icon><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></Icon>} aria-label="Undo" />
        <Toolbar.Button icon={<Icon><path d="m15 14 5-5-5-5" /><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" /></Icon>} aria-label="Redo" disabled />
      </Toolbar.Group>
      <Toolbar.Divider />
      <Toolbar.Group aria-label="Text">
        <Toolbar.Button
          icon={<Icon><path d="M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z" /></Icon>}
          aria-label="Bold"
          selected={bold}
          onClick={() => setBold(!bold)}
        />
      </Toolbar.Group>
      <Toolbar.Divider />
      <Toolbar.Button>Clear</Toolbar.Button>
    </Toolbar>
  );
}
```

## 탐색

[contract:components.toolbar.roving]: #
뿌리는 `role="toolbar"`이고 `aria-label`로 이름을 받으며 `aria-orientation`이 방향을 말합니다. 안의 버튼은 [RovingFocus](../primitives/focus.md)로 묶여 있어 Tab 정지가 하나입니다. Tab은 줄에 들어와 마지막으로 포커스가 있던 버튼(처음에는 첫 버튼)에 서고, 다시 Tab을 누르면 줄을 떠납니다. 줄 안에서는 가로일 때 왼쪽·오른쪽, 세로일 때 위·아래 방향키가 포커스를 옮기고 Home과 End는 처음과 끝으로 갑니다. 끝에서 더 누르면 돌지 않고 멈춥니다(`loop`는 쓰지 않습니다). 글자가 오른쪽에서 왼쪽으로 흐르는 문서에서는 왼쪽·오른쪽이 거울처럼 바뀝니다.

비활성 버튼은 RovingFocus의 계약을 따라 방향키 순서에도 Tab 순서에도 들어가지 않습니다. 방향키는 비활성 버튼을 건너뛰어 다음 활성 버튼으로 갑니다. 그래서 켜졌다 꺼지는 버튼(실행 취소)이 비활성이어도 포커스가 갈 곳을 잃지 않지만, 비활성인 이유를 키보드 사용자가 포커스로 읽을 수는 없습니다. 이유가 필요하면 줄 밖의 글로 알립니다.

## 누름 상태

[contract:components.toolbar.pressed]: #
`Toolbar.Button`에 `selected`를 주면 `aria-pressed`(`true` 또는 `false`)가 달리고, 켜진 버튼은 고른 모습, 곧 soft 면을 `border.base` 선 한 줄이 두른 모습(`framed`와 같은 모습)이 됩니다. 꺼진 버튼은 면도 선도 없는 `ghost`입니다. `selected`를 주지 않은 버튼은 누름 상태가 없는 일반 버튼입니다(`aria-pressed`가 없습니다). 상태를 쥐는 것은 앱입니다 — `selected`와 `onClick`을 이어 주면 됩니다. 한 번에 하나만 켜지는 모음은 Toolbar의 일이 아니라 [SegmentControl](../atoms/README.md)의 일입니다.

## 묶음

[contract:components.toolbar.groups]: #
`Toolbar.Group`은 이름(`aria-label`)을 받는 `role="group"`이고 안의 버튼을 `xs` 간격으로 붙여 놓습니다. 묶음과 묶음 사이는 `sm` 간격이고, 그 사이에 `Toolbar.Divider`를 두면 선이 줄의 방향을 가로질러 긋습니다 — 가로 줄에서는 세로선, 세로 줄에서는 가로선이며, 선은 줄의 높이(폭)만큼 늘어납니다. 가로 줄은 모자라면 다음 줄로 감깁니다. 묶음을 거치지 않고 줄 바로 밑에 놓은 버튼도 같은 줄의 일부입니다.

## 버튼

[contract:components.toolbar.buttons]: #
`Toolbar.Button`은 [Button](../atoms/README.md#button--iconbutton--spinner--link) 위에 서며 기본이 `ghost` · `rounded`입니다(패널과 줄 안의 버튼은 rounded입니다). 크기는 Toolbar의 `size`를 따르고 하나씩 `size`로 덮어쓸 수 있습니다. 글자(`children`)가 있으면 `icon`이 글자 앞에 놓이고, 글자 없이 `icon`만 있으면 [IconButton](../atoms/README.md#button--iconbutton--spinner--link)이라서 `aria-label`이 타입으로 필수입니다. 한 줄에 solid 버튼을 두는 일은 막지 않지만, 영역마다 solid는 주 행동 하나라는 규칙은 그대로입니다.

[contract:components.toolbar.surface]: #
`ref` · 네이티브 attribute · `className` · `style` · `data-testid`는 `Toolbar`에서는 `role="toolbar"`인 요소로, `Toolbar.Button`에서는 그 버튼으로 갑니다. 뿌리 요소가 곧 보이는 상자이기 때문에 둘이 갈라지지 않습니다.
