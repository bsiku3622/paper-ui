# ConfirmDialog

ConfirmDialog는 [Dialog](../components/dialog.md) 위에 선 예·아니오 확인입니다. 취소와 확인 두 버튼, 기다리는 동안의 잠금, 실패했을 때의 한 줄, 되돌릴 수 없는 일을 위한 `danger` tone을 갖추고 있어서, 앱마다 따로 짜 온 busy 잠금과 오류 줄을 대신합니다. 자기 모습은 없고, 열고 닫기와 포커스 가두기와 돌려주기, Escape, 바깥 누르기는 모두 `Dialog`의 것입니다. 이 부품은 `Dialog`와 [Notice](notice.md)를 엮는 Molecule이고, 대기 중인지 아닌지 하나를 쥘 뿐 overlay 동작은 가지지 않습니다.

## 언제 쓰는가

- 예·아니오로 끝나는 결정이면 ConfirmDialog입니다. 입력칸이 있거나 단계가 여럿이면 [Dialog](../components/dialog.md)를 직접 씁니다.
- 흐름을 막지 않는 안내는 [Notice](notice.md)입니다.
- 일어난 일을 잠깐 알렸다 거두는 것은 Toast의 일입니다.

## prop

| prop | 값 | 기본값 |
| --- | --- | --- |
| `open` · `defaultOpen` · `onOpenChange` | 열림 상태. 제어하거나 비제어로 둡니다 | 닫힘 |
| `trigger` | 여는 버튼. 열림 상태의 뿌리 안에 그려지므로 `<Button as={Dialog.Trigger}>`를 줍니다 | 없음 |
| `title` | 제목. 모달의 이름이 됩니다 | 필수 |
| `description` | 제목 아래의 설명. 모달의 설명이 됩니다 | 없음 |
| `confirmLabel` · `cancelLabel` | 두 버튼의 글 | 언어 목록의 `confirmConfirm` · `confirmCancel` |
| `tone` | `default` · `danger` | `default` |
| `size` | `sm` · `md` · `lg` (`DIALOG_SIZES`) | Dialog의 기본 |
| `onConfirm` | 확인을 누르면 부르는 함수. promise를 돌려줄 수 있습니다 | 없음 |
| `errorText` | 실패 줄의 글. 노드이거나 오류를 받는 함수입니다 | 언어 목록의 `confirmFailed` |
| `children` | 설명 아래의 본문 | 없음 |
| `data-testid` | 눈에 보이는 상자(대화상자)로 | 없음 |

`ref`는 대화상자 요소로 갑니다.

```tsx
import { Button, ConfirmDialog, Dialog } from "@studio-baeks/paper-ui";

export function DeleteEntry({ remove }: { remove: () => Promise<void> }) {
  return (
    <ConfirmDialog
      tone="danger"
      title="항목을 삭제할까요?"
      description="되돌릴 수 없습니다."
      confirmLabel="삭제"
      errorText={(error) => `삭제하지 못했습니다: ${String(error)}`}
      onConfirm={remove}
      trigger={<Button as={Dialog.Trigger} accent="error" variant="hairline">삭제…</Button>}
    />
  );
}
```

## 기다림과 실패

[contract:molecules.confirm-dialog.pending]: #
`onConfirm`이 promise를 돌려주면 끝날 때까지 대화상자는 기다리는 중입니다.

1. 확인 버튼은 `loading`이 되어 눌리지 않고, 자기 안내(`loading`의 알림)를 그대로 말합니다.
2. 취소 버튼은 꺼집니다.
3. 바깥 누르기와 Escape로는 닫히지 않습니다(`dismissable={false}` · `keyboardDismissDisabled`).
4. 닫기 버튼은 처음부터 없습니다. 나가는 길은 취소 하나입니다.
5. promise가 이행되면 `onOpenChange(false)`로 닫힙니다. `onConfirm`이 promise를 돌려주지 않으면 확인을 누르는 즉시 닫힙니다.
6. 기다리는 중에 다시 누른 확인은 `onConfirm`을 또 부르지 않습니다. 대화상자가 사라진 뒤에 promise가 끝나도 상태를 바꾸지 않고 `onOpenChange`도 부르지 않습니다.

[contract:molecules.confirm-dialog.failure]: #
promise가 거부되거나 `onConfirm`이 던지면 대화상자는 열린 채 기다림이 끝나고, `Notice tone="error"`가 행동 줄 위에 나타납니다. Notice의 `role="alert"`가 그 글을 읽어 줍니다. 글은 `errorText`(노드이거나 오류를 받는 함수)이고 생략하면 `confirmFailed`입니다. 다음에 확인을 누르면 그 줄이 지워지고 다시 시도하며, 닫았다가 다시 열면 옛 오류는 남아 있지 않습니다.

## tone과 포커스

[contract:molecules.confirm-dialog.tone]: #
`default`는 `role="dialog"`이고 확인 버튼이 `primary`의 `solid`입니다. `danger`는 `role="alertdialog"`이고 확인 버튼이 `error`의 `solid`입니다. 취소는 어느 쪽이든 `ghost`이고, solid는 확인 버튼 하나뿐입니다.

[contract:molecules.confirm-dialog.focus]: #
처음 포커스는 `default`에서 확인 버튼에, `danger`에서 취소 버튼에 놓입니다. 되돌릴 수 없는 일은 Enter 한 번으로 실행되지 않습니다. 닫히면 포커스는 `trigger`로 돌아갑니다.

## 글

[contract:molecules.confirm-dialog.labels]: #
제목이 대화상자의 이름이고 `description`이 설명입니다. 두 버튼의 글은 `PaperProvider`의 `locale`이 고르는 목록(`confirmConfirm` · `confirmCancel`, 한국어는 "확인" · "취소")에서 오고, `confirmLabel` · `cancelLabel`로 바꿉니다. 실패 줄의 기본 글(`confirmFailed`)도 같은 목록에서 옵니다.

## 접근성

대화상자의 이름과 설명, 포커스 가두기와 돌려주기, Escape는 `Dialog`가 맡습니다. 이 부품이 더하는 것은 앞 절의 약속입니다. 포커스의 처음 자리(위 `focus`), 기다리는 중에는 닫히지 않는 것(위 `pending`), 실패가 `alert`로 읽히는 것(위 `failure`)입니다. 두 버튼은 평범한 컨트롤이라 탭 순서에 들고 Enter와 Space로 눌립니다.

## 넣지 않은 것

입력칸이 있는 확인(`PromptDialog`), 여러 단계, "다시 묻지 않기" 체크, `Dialog`의 `busy` prop은 넣지 않았습니다.
