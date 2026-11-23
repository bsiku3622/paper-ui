# Notice

Notice는 옅은 면 위의 한 줄 안내입니다. tone 그림, 글, 끝의 행동 하나로 이루어지고, 손으로 지어 온 alert · callout · banner를 대신합니다. 레이아웃과 배선만 하고 자기 모습은 없습니다 — 면과 글자색은 `Paint`의 soft 배색이 그립니다.

## 언제 쓰는가

- 상태를 한 낱말로 붙이려면 [Badge](../atoms/README.md)입니다. Notice는 문장입니다.
- 사용자의 결정을 막고 기다려야 하면 [Dialog](../components/dialog.md)입니다. Notice는 흐름을 멈추지 않습니다.
- 입력칸 하나의 오류는 `FormField`의 `error`입니다. Notice는 화면이나 패널 전체에 대한 말입니다.
- 일어난 일을 잠깐 알렸다 거두는 것은 Toast의 일이고, Notice는 자리에 남습니다.

## prop

| prop | 값 | 기본값 |
| --- | --- | --- |
| `tone` | `neutral` · `info` · `success` · `warning` · `error` (`NOTICE_TONES`) | `neutral` |
| `title` | 본문 위의 짧은 한 줄(strong) | 없음 |
| `icon` | 앞의 그림. 생략하면 tone의 그림, `false`면 없음, 노드를 주면 그것으로 바꿈 | tone의 그림(중립은 없음) |
| `action` | 끝 칸. 보통 `<Button size="xs" variant="ghost" shape="rounded">` | 없음 |
| `live` | `auto` · `off` — `off`는 role을 없앱니다 | `auto` |
| `toneLabel` | 소리 내어 읽는 tone 낱말. 중립에서는 쓰이지 않습니다 | 언어 목록의 `noticeInfo` 등 |
| `children` | 본문 | 없음 |
| `className` · `data-testid` | 눈에 보이는 상자(뿌리)로 | 없음 |

`role`은 prop이 아닙니다. 타입에서 빠져 있어 역할 규칙을 비켜 갈 수 없습니다.

```tsx
import { Button, Notice } from "@studio-baeks/paper-ui";

export function Archive({ retry }: { retry: () => void }) {
  return (
    <Notice
      tone="warning"
      title="동기화가 멈췄습니다"
      action={<Button size="xs" variant="ghost" shape="rounded" onClick={retry}>다시 시도</Button>}
    >
      원격 사본이 읽는 사이에 바뀌어 두 쪽의 항목 순서가 맞지 않습니다.
    </Notice>
  );
}
```

## 모습

[contract:molecules.notice.paint]: #
tone이 `Paint`의 accent이고 variant는 `soft`입니다. 중립은 accent 없이 `sunken` 면 위의 `muted`입니다. 그림자도 없고 눈에 띄는 선도 없습니다. 모서리는 `md`, 안쪽 여백은 `md`, 그림과 글 사이는 `sm`입니다. 투명한 선 한 줄이 둘러서 forced colors에서는 그 선이 시스템 색으로 그려져 경계가 남습니다. 글자 대비는 라이트와 다크 모두 다섯 tone에서 4.5:1 이상입니다.

[contract:molecules.notice.slots]: #
`icon`은 세 가지입니다. 생략하면 tone의 그림(info · success · warning · error마다 다름, 중립은 그림 없음), `false`면 그림 없음, 노드를 주면 그것으로 바꿉니다(`Icon`으로 감싸서 줍니다). 그림 칸은 본문 한 줄 높이라 두 줄 이상의 안내에서도 그림이 첫 줄에 붙어 있습니다. `title`은 본문 위의 strong 한 줄이고, `action`은 끝 칸에 앉습니다.

[contract:molecules.notice.targets]: #
ref와 native 속성(`id` · `lang` · `aria-*` 등)은 뿌리 `div`로 가고, `className`과 `data-testid`도 같은 뿌리로 갑니다. 뿌리가 눈에 보이는 상자이면서 뜻을 가진 요소입니다.

## 접근성

[contract:molecules.notice.role]: #

| tone | role |
| --- | --- |
| `error` | `alert` |
| `info` · `success` · `warning` | `status` |
| `neutral` | 없음 |
| 어느 tone이든 `live="off"` | 없음 |

role은 tone이 정하고 `aria-live`를 따로 달지 않아 둘이 함께 있는 일이 없습니다.

[contract:molecules.notice.tone-spoken]: #
중립이 아닌 Notice는 본문 앞에 tone 낱말(`toneLabel`, 기본은 언어 목록의 `noticeInfo` · `noticeSuccess` · `noticeWarning` · `noticeError`)을 눈에 보이지 않는 글로 두어 소리 내어 읽습니다. 색이 뜻의 유일한 전달자가 되지 않게 하는 것이고, 그림은 보조 기술에서 숨습니다. 

동적으로 끼워 넣은 status 영역은 대부분의 읽기 도구가 끼워 넣는 순간에 알립니다. 서버가 처음부터 그려 둔 영역은 알리지 않으므로, 알림이 꼭 닿아야 하는 앱은 `announce()`도 함께 부릅니다. `action`은 평범한 컨트롤이라 탭 순서에 들고, 닫기 버튼은 없습니다.

## 넣지 않은 것

닫기 버튼과 자동으로 사라지는 동작(Toast의 일), 꽉 찬 `solid` 모습, `Alert`라는 이름, 그림 칸의 삽화, `role` prop은 넣지 않았습니다.
