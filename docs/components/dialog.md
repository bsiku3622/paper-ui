# Dialog

Dialog는 제목을 가진 모달입니다. [Floating](../primitives/float.md)의 `presentation="modal"` 위에 서므로 scrim, 포커스 가두기와 돌려주기, Escape, 바깥 누르기로 닫기, 스크롤 잠금, `aria-modal`, 들고 나는 움직임은 모두 Floating의 것입니다. Dialog는 면(`raised`, `lg` 모서리, `xl` 여백)과 제목 · 설명 · 본문 · 행동의 틀, 폭 세 단계만 더합니다.

| 부품 | 하는 일 | 주요 prop |
| --- | --- | --- |
| `Dialog` | 열림 상태를 쥔 뿌리 | open · defaultOpen · onOpenChange |
| `Dialog.Trigger` | 여는 버튼. `Floating.Trigger`와 같은 부품 | `as` |
| `Dialog.Content` | 제목이 있는 모달 면 | title · description · actions · actionsLayout · closeButton · closeLabel · size · role · dismissable · keyboardDismissDisabled · initialFocusRef |
| `Dialog.Close` | 닫는 버튼. `Floating.Close`와 같은 부품 | `as` |

```tsx
import { useState } from "react";
import { Button, Dialog } from "@studio-baeks/paper-ui";

export function DeleteFile({ remove }: { remove: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button accent="error" onClick={() => setOpen(true)}>Delete</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content
          role="alertdialog"
          dismissable={false}
          keyboardDismissDisabled
          title="Delete benchy.gcode?"
          description="This cannot be undone."
          actions={
            <>
              <Button as={Dialog.Close} variant="ghost">Cancel</Button>
              <Button accent="error" onClick={() => { remove(); setOpen(false); }}>Delete</Button>
            </>
          }
        />
      </Dialog>
    </>
  );
}
```

여는 버튼이 Dialog 안에 있으면 `Dialog.Trigger`로 열림을 알아서 잇습니다. 모양은 Atom이 입히므로 `<Button as={Dialog.Trigger}>`입니다. `<Dialog.Trigger as={Button}>`은 개발 오류입니다 — 부품이 Atom을 대상으로 삼는 길은 없습니다([Floating](../primitives/float.md)과 같습니다).

```tsx
import { Button, Dialog } from "@studio-baeks/paper-ui";

export function Rename() {
  return (
    <Dialog>
      <Button as={Dialog.Trigger}>Rename</Button>
      <Dialog.Content title="Rename file" closeButton size="md">
        …
      </Dialog.Content>
    </Dialog>
  );
}
```

## 이름

[contract:components.dialog.anatomy]: #
`Dialog`는 열림(`open` · `defaultOpen` · `onOpenChange`)만 쥐고, 닫혀 있으면 `Dialog.Content`는 아무것도 그리지 않습니다. 열리면 `aria-modal`이 있는 모달이 되고, `Dialog.Trigger`는 열고 `Dialog.Close`는 닫습니다. 둘은 Floating의 부품 그대로라서 `<Button as={Dialog.Trigger}>`처럼 Atom에 건넵니다.

[contract:components.dialog.name]: #
`title`은 필수이고 `title` 역할의 `h2`입니다. 모달의 이름(`aria-labelledby`)이 됩니다. `description`은 모달을 풀어 주는 글(`aria-describedby`)이고 `ink.secondary`입니다. `role`은 기본 `dialog`이고, 되돌릴 수 없는 일을 묻는 확인에는 `alertdialog`를 줍니다. `role`은 의미만 바꿀 뿐 바깥 누르기와 Escape로 닫는 길은 그대로이므로, 선택 없이 닫히면 안 되는 확인에는 바깥 누르기를 끄는 `dismissable={false}`와 Escape를 끄는 `keyboardDismissDisabled`를 함께 줍니다.

## 본문과 행동

[contract:components.dialog.actions]: #
자식은 제목과 설명 아래의 본문입니다. `actions`는 본문 아래에 놓이는 행동 줄이고, 기본(`actionsLayout="row"`)은 끝에 모이는 한 줄이며 모자라면 감깁니다. `actionsLayout="stack"`은 행동마다 한 줄씩 너비를 꽉 채워 쌓습니다 — 단추가 설명을 달고 있는 대화상자에 씁니다. 행동의 순서와 어느 것이 주인지는 앱이 정합니다.

[contract:components.dialog.close-button]: #
`closeButton`은 제목 곁에 닫는 아이콘 버튼(ghost, sm)을 둡니다. 이름은 `closeLabel`로 줍니다. 주지 않으면 언어가 정한 문구(`messages.close`, 영어 "Close" · 한국어 "닫기")이고, 앱 전체의 문구는 `PaperProvider`의 `messages`로 바꿉니다. 행동 줄에 닫는 단추가 있으면 두지 않아도 됩니다.

## 크기와 넘침

[contract:components.dialog.size]: #
`size`는 폭의 세 단계입니다 — `sm`(기본)은 읽기 폭 `measure.xs`, `md`는 `measure.xl`, `lg`는 `container.content`. 모두 창을 넘지 않고(가장자리에는 `layout.gutter`가 남습니다) 창이 더 좁으면 창에 맞춰 줄어듭니다. `sm`은 확인 · 짧은 입력 대화상자, `lg`는 편집기처럼 넓은 내용용입니다. 어휘는 `/tokens`의 `DIALOG_SIZES`와 `DialogSize`입니다.

[contract:components.dialog.scroll]: #
내용이 창보다 길면 대화상자는 창의 높이 안에서 멈추고 면 안에서 스크롤합니다. 페이지는 열려 있는 동안 스크롤이 잠깁니다.

[contract:components.dialog.forced-colors]: #
forced colors에서는 raised 면과 그림자와 scrim이 사라지므로, 대화상자는 1px 실선 테두리(CanvasText)로 가장자리를 남깁니다. 떠 있는 면 전부(Select의 목록, DatePicker의 달력 패널 포함)가 같은 규칙입니다.

## 닫기와 처음 포커스

[contract:components.dialog.behavior]: #
`ref` · 네이티브 attribute · `className` · `data-testid`는 모달 면으로 갑니다. 닫는 길과 처음 포커스는 Floating의 것을 그대로 건넵니다 — `dismissable`(바깥 누르기로 닫기, 기본 켜짐), `keyboardDismissDisabled`(Escape로 닫지 않기), `initialFocusRef`(열릴 때 포커스를 받을 요소). 포커스를 정하지 않으면 안의 첫 탭 정지가 받고, 닫히면 연 요소로 돌아갑니다.
