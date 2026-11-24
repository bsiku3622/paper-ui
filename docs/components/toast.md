# Toast

Toast는 바닥에 쌓였다가 저절로 사라지는 짧은 알림입니다. 저장했다, 지웠다, 연결이 끊겼다처럼 방금 일어난 일을 알리고, 필요하면 되돌리기 같은 행동 하나를 붙입니다. `<Toast>`를 앱 위쪽에 한 번 두고, 아무 곳에서나 `useToast()`가 돌려주는 함수를 부릅니다. 약속 · 이동 · 결정을 알리는 글은 알림이 아니라 [Dialog](dialog.md)의 일이고, 화면에 붙어 있어야 하는 글은 [Notice](../molecules/notice.md)의 일입니다.

| 부품 | 하는 일 | 주요 prop |
| --- | --- | --- |
| `Toast` | 알림의 줄(대기열)을 쥐고 화면 바닥에 그리는 뿌리. 내용은 그대로 그립니다 | `placement` · `max` · `duration` · `label` · `dismissLabel` |
| `useToast()` | 알림을 띄우는 함수를 돌려줍니다. `Toast` 안에서만 부를 수 있습니다 | — |

| prop | 값 | 기본값 |
| --- | --- | --- |
| `placement` | `bottom`(가운데) · `bottom-end`(끝) | `bottom-end` |
| `max` | 한꺼번에 보이는 알림의 수. 넘치면 가장 오래된 것이 나갑니다 | `3` |
| `duration` | 알림이 머무는 시간(ms). `null`이면 닫을 때까지 머뭅니다 | `5000` |
| `label` | 알림 줄의 이름 | 언어가 정한 문구 |
| `dismissLabel` | 닫기 버튼의 이름 | 언어가 정한 문구 |

`useToast()`가 돌려주는 함수는 호출할 때마다 알림 하나를 띄우고 그 `id`를 돌려줍니다.

| 부름 | 하는 일 |
| --- | --- |
| `toast(message, options?)` | 알림을 띄우고 `id`를 돌려줍니다. 같은 `id`로 다시 부르면 새로 쌓지 않고 그 알림을 바꿉니다 |
| `toast.dismiss(id?)` | `id`의 알림을 닫습니다. 주지 않으면 가장 나중에 뜬 알림을 닫습니다 |
| `toast.clear()` | 모두 닫습니다 |

| option | 값 | 기본값 |
| --- | --- | --- |
| `tone` | `neutral` · `info` · `success` · `warning` · `error` (`NOTICE_TONES`) | `neutral` |
| `action` | `{ label, onSelect }`. 누르면 `onSelect`를 부르고 알림을 닫습니다 | 없음 |
| `duration` | 이 알림만의 머무는 시간(ms) 또는 `null` | `Toast`의 `duration`. `action`이 있으면 `null` |
| `id` | 알림의 이름. 같은 `id`는 하나로 모입니다 | 만들어 줍니다 |

```tsx
import { Button, Toast, useToast } from "@studio-baeks/paper-ui";

function DeleteButton({ remove, restore }: { remove: () => void; restore: () => void }) {
  const toast = useToast();
  return (
    <Button
      onClick={() => {
        remove();
        toast("Moved to trash", { action: { label: "Undo", onSelect: restore } });
      }}
    >
      Delete
    </Button>
  );
}

export function App() {
  return (
    <Toast placement="bottom-end" max={3}>
      <DeleteButton remove={() => {}} restore={() => {}} />
    </Toast>
  );
}
```

## 읽어 주기

[contract:components.toast.announce]: #
알림은 뜨는 순간 [`announce()`](../primitives/a11y.md)로 한 번 읽힙니다 — 보통은 `polite`로, `error`는 `assertive`로 읽힙니다. 말하는 글은 알림에 적힌 글이고, `neutral`이 아니면 그 앞에 톤을 말하는 낱말(성공 · 주의 · 오류처럼 언어가 정한 문구)이 붙습니다. 보이는 알림은 두 번째 라이브 영역이 아니라서(`role="status"` · `alert` · `aria-live`가 없습니다) 같은 알림을 두 번 읽지 않습니다. 같은 `id`로 알림을 바꾸면 바뀐 글이 다시 읽힙니다. 글이 `ReactNode`라서 읽는 글은 그려진 글자(textContent)에서 가져옵니다.

[contract:components.toast.tone]: #
톤은 색만으로 전하지 않습니다. `neutral`이 아닌 알림은 톤의 상태 잉크로 칠한 그림(`aria-hidden`)을 앞에 달고, 눈에는 보이지 않는 톤의 낱말(`VisuallyHidden`)을 글 앞에 둡니다. 면은 톤과 상관없이 같은 떠 있는 카드(`raised` 면 + `border.base` 선 + `toast` elevation의 그림자)입니다.

## 줄

[contract:components.toast.region]: #
알림이 하나라도 있는 동안에만 알림 줄이 `role="region"`으로 서고, 이름(`aria-label`)은 `label` prop으로 바꾸지 않으면 언어가 정한 문구(`messages.toastRegion`, 영어 "Notifications" · 한국어 "알림")입니다. 줄은 창 바닥에 붙은 `position: fixed` 상자이고 `placement`가 가운데나 끝을 고릅니다. 줄의 `ref`를 받는 자리는 없고, 나머지 네이티브 attribute · `className` · `data-testid`는 줄로 갑니다(뿌리 요소가 곧 보이는 상자입니다). 줄은 문서의 맨 끝(포털)에 서므로 Tab 순서에서 마지막이고, 폰의 안전 영역(`env(safe-area-inset-bottom)`)과 `layout.gutter` 중 큰 쪽만큼 바닥에서 떨어집니다. 알림 하나의 너비는 `measure.xs`를 넘지 않고 창보다 넓어지지 않습니다.

[contract:components.toast.queue]: #
알림은 먼저 뜬 것이 위에, 나중에 뜬 것이 바닥 가까이에 쌓입니다. `max`를 넘으면 가장 오래된 알림이 나갑니다. 알림은 `duration`이 지나면 저절로 나가고, 나갈 때는 `exit` 모션 역할을 한 번 거친 뒤에 문서에서 사라집니다(모션 줄이기 설정에서는 바로 끝납니다). `duration`은 알림마다 줄 수 있고 `null`이면 닫기 전에는 머뭅니다. 같은 `id`로 다시 부르면 알림이 하나로 모이고 시간도 처음부터 다시 셉니다. `Toast` 밖에서 `useToast()`를 부르면 어디를 고쳐야 하는지 적힌 오류를 던집니다.

## 멈춤과 닫기

[contract:components.toast.pause]: #
알림의 시간은 세 경우에 멈추고, 풀리면 남은 시간부터 다시 갑니다 — 포인터가 알림 위에 있을 때, 포커스가 알림 안에 있을 때, 문서가 가려졌을 때(탭을 떠나 있을 때)입니다. 읽는 도중에 사라지는 일이 없게 하려는 약속입니다.

[contract:components.toast.action]: #
`action`이 있는 알림은 일반 Tab 순서에 드는 ghost · xs · rounded 버튼을 갖습니다. 누르면 `onSelect`를 부르고 알림을 닫습니다. 행동이 있는 알림이 키보드 사용자가 닿기 전에 사라지면 함정이 되므로, 행동이 있는 알림의 `duration` 기본값은 `null`(저절로 나가지 않음)입니다. 시간을 정하는 것은 앱이고, 정하더라도 포커스가 안에 있는 동안은 멈춥니다. 다만 알림 줄은 문서 맨 끝에 있어서 키보드로 닿으려면 Tab을 여러 번 눌러야 합니다. 그래서 알림으로만 할 수 있는 일을 만들지 않습니다 — 되돌리기는 앱의 다른 길에도 있어야 합니다.

[contract:components.toast.dismiss]: #
모든 알림에는 닫기 버튼(ghost · xs · rounded 아이콘 버튼)이 있고 이름은 `dismissLabel` 또는 언어가 정한 문구(`messages.toastDismiss`, "Dismiss" · "닫기")입니다. 알림 안에 포커스가 있을 때 Escape를 누르면 그 알림이 닫히고, 다른 키는 닫지 않습니다. 포커스가 알림 안에 있다가 알림이 닫히면(시간이 다 돼서, `max`에 밀려서, 닫기 버튼과 Escape로) 포커스는 그 알림으로 오기 전에 있던 요소가 돌려받습니다(그 요소가 사라졌으면 문서 바닥에 남습니다).

## 쌓이는 순서

알림은 `toast` elevation에 서서 모달(`modal`)보다 위에 보입니다. 다만 모달이 열려 있는 동안에는 포커스가 모달 안에 갇히므로 알림의 버튼에 키보드로 닿을 수 없고, 모달 바깥을 누르면 모달이 닫힙니다 — 알림의 버튼도 모달 바깥이기 때문입니다. 모달 위에서 일어난 일은 알림으로 읽히기만 한다고 보고, 눌러야 하는 행동은 모달 안에 둡니다. 알림 줄은 창에 붙어 있어서 [Sidebar](README.md#sidebar)의 레일이 서는 시작쪽 가장자리와 `bottom-end`는 겹치지 않고, 폭이 좁아 가운데 알림(`bottom`)이 레일에 닿는 화면에서는 `bottom-end`를 씁니다.

## 싣지 않은 모습

- **검은 알약.** 데모 모음과 Funky가 그리는 `theme="inverse"` · `radius="full"`의 짙은 알약입니다. 이 시스템은 떠 있는 것에 `raised` 카드와 그림자를 주는 모습을 골랐고, 알약은 모양의 문제라서 보류했습니다. 이 모습을 쓸지는 사용자가 정합니다.
- 약속(Promise)을 따라가는 알림, 밀어서 닫기, 알림마다 다른 내용 슬롯, 이동해도 남는 알림은 만들지 않았습니다.
