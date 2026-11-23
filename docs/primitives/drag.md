# Drag

Drag Primitive는 끌어 옮기기와 놓기를 맡는 2차 primitive입니다. 색과 크기는 고르지 않고, 상태를 `data-*` 속성과 children 함수로 노출해 소비자가 스타일을 붙이게 합니다. 입력 정규화와 native drag and drop은 React Aria에 위임하고, Paper가 공개 API와 상태 연결을 소유합니다(옵션 · 이벤트 · 항목 타입은 모두 Paper가 선언합니다). transfer drag의 키보드 버튼(Draggable.Handle)은 native button이고, 눌림은 drag hook이 직접 다룹니다.

| 컴포넌트 | Hook | 책임 | 기본값 |
| --- | --- | --- | --- |
| Draggable | useDraggable | mode, activation, disabled, move 또는 transfer 옵션 | move / surface. Handle은 별도 입력 대상 |
| Droppable | useDroppable | 허용 작업과 onDrop lifecycle, disabled | keyboard 접근 가능한 div |
| FileDrop | — | 놓은 파일만 건네는 Droppable. onFiles · accept · multiple · onReject · disabled | 역할도 Tab 정지도 없는 div. 아무것도 칠하지 않고 아무 말도 하지 않음 |

## Drag: move와 transfer

Draggable·useDraggable는 mode로 두 계약을 명시합니다.

[contract:primitives.draggable.modes]: #

| 모드 | 책임 | 필수 입력 |
| --- | --- | --- |
| move, 기본값 | x/y 좌표 이동 | 없음 |
| transfer | 데이터 drag and drop | getItems() |

[contract:primitives.draggable.input-paths]: #
두 모드는 disabled와 activation=surface/handle을 공유합니다. Activation 기본값은 surface입니다. handle을 선택하면 포인터와 키보드 입력 모두 손잡이에서만 시작합니다. 손잡이를 쓰는 panel 예시는 다음과 같습니다.

```tsx
<Draggable activation="handle" defaultPosition={{ x: 0, y: 0 }} aria-label="이동 패널">
  <Draggable.Handle aria-label="패널 이동">⠿</Draggable.Handle>
  <Text>박스 전체가 움직입니다.</Text>
  <Button>독립적인 내부 액션</Button>
</Draggable>
```

[contract:primitives.draggable.disabled]: #
Draggable은 기본 div이고 `as`로 다른 태그를 고릅니다. children 함수는 `{ position, isDragging, isDisabled }`(`DraggableState`)를 받습니다. 비활성 Draggable은 끌기만 멈추고 안쪽 내용은 그대로 동작하며, `data-disabled`와 대상에 맞는 투영(div에는 `aria-disabled`, button에는 native `disabled`)이 달리고 not-allowed 커서를 보입니다.

[contract:primitives.draggable.handle]: #
Draggable.Handle(`DraggableHandleProps`)은 부모 Draggable 내부에 있어야 하며 aria-label이 필수입니다. 기본은 native button이고 `as`로 다른 대상을 고를 수 있으며, `disabled`는 [공통 계약](README.md#공통-계약)의 투영을 따르고, Handle 자신의 `disabled`는 Draggable이 살아 있어도 그 Handle의 포인터와 키 입력을 모두 끕니다. Handle은 키보드 끌기를 React Aria의 press로 직접 다루므로 `Pressable`로 감싸지 않습니다(press 뒤에 click이 따라오면 끌기가 취소됩니다). Input 대상은 Handle, 측정과 이동 대상은 전체 Draggable입니다. Surface 모드도 자식 button·input·textarea·select·link·contenteditable·data-drag-ignore에서 시작한 입력은 이동으로 처리하지 않습니다. 내부 입력의 방향키도 부모를 이동시키지 않습니다.

[contract:primitives.draggable.controlled]: #
Move 모드는 position/defaultPosition/onPositionChange, axis=both/x/y, keyboardStep, onDragStart/onDragMove/onDragEnd/onDragCancel을 받습니다. Event는 position·시작점 기준 delta·pointerType을 제공합니다. 컴포넌트는 CSS translate로 이동하고, hook 사용자는 position을 자신의 요소에 적용합니다. 방향키로 이동하고, 포인터 이동 중 Escape는 시작 좌표로 복귀하며 onDragCancel을 호출합니다. 이 Escape는 거기서 멈추므로 드래그가 일어나는 모달이나 팝오버는 닫히지 않고, 드래그가 끝난 뒤의 Escape가 닫습니다. 브라우저가 포인터를 취소해도(`pointercancel`) 같게 취소로 끝나며 onDragEnd는 부르지 않습니다. Disabled 전환도 진행 중인 move를 취소합니다.

[contract:primitives.draggable.keyboard-step]: #
방향키 한 번은 `keyboardStep`만큼 움직입니다. `keyboardStep`은 gap 단계 이름(`xs` · `sm` · `md` · `lg` …)이고 기본은 `sm`(8)이며, 키를 누르는 때 Draggable 요소 자리에서 재어 픽셀로 바뀝니다 — 하위 트리가 gap scale을 덮으면 걸음도 따라갑니다. 포인터 이동은 단계와 무관하게 포인터가 간 만큼입니다.

자유 이동은 layout 안의 visual offset입니다. 재정렬, 충돌 처리, snap, 경계 제한, 위치 저장은 제공하지 않으며 필요한 상위 조합이 결정합니다.

Hook에서 이동 대상과 손잡이를 분리하는 예시입니다.

```tsx
const { dragProps, handleProps, position } = useDraggable({ activation: "handle" });

return (
  <div {...dragProps} style={{ translate: position.x + "px " + position.y + "px" }}>
    <button {...handleProps} type="button" aria-label="패널 이동">⠿</button>
    <PanelContents />
  </div>
);
```

[contract:primitives.draggable.refs]: #
useDraggable는 dragProps·handleProps·position·isDragging·cancel을 반환합니다. dragProps에는 이동 대상의 ref와 data-dragging · data-disabled · aria-disabled가 들어 있고, handleProps에는 data-dragging · data-disabled가 들어 있습니다. 외부 ref·이벤트와 함께 쓰려면 `mergeProps`로 병합하고, 객체 spread로 한쪽을 덮어쓰지 않습니다. Draggable과 Droppable은 내부 ref와 전달받은 ref를 함께 연결합니다.

## Transfer와 Drop

[contract:primitives.draggable.transfer]: #
Transfer 모드의 getItems는 MIME type과 문자열 데이터의 record(`DragItem`) 배열을 반환합니다. getAllowedDropOperations로 move/copy/link 허용 작업(`DropOperation`)을 선택하고 onDragStart/onDragMove/onDragEnd로 lifecycle(`TransferDragEvent`)을 받습니다. Native drag preview는 전체 박스를 사용합니다. Handle만 등록해도 키보드와 스크린리더 경로를 함께 제공합니다.

[contract:primitives.droppable.options]: #
Droppable·useDroppable은 getDropOperation(types, allowedOperations), getDropOperationForPoint, onDropEnter/onDropMove/onDropExit/onDropActivate/onDrop, disabled를 받습니다. getDropOperation은 허용한 작업 또는 cancel을 반환합니다. 그 `types`(`DragTypes`)는 `has(type)`으로 드래그가 실은 종류를, `hasFiles`로 파일이 실렸는지를 말합니다 — 파일의 종류는 엔진에 따라 드래그 도중에 알 수 없지만 파일이 실렸다는 사실은 모든 엔진이 알려 줍니다. useDroppable은 ref 인자를 받지 않습니다. 결과는 dropProps(ref · data-drop-target · data-disabled · aria-disabled)와 isDropTarget이며, 이벤트는 `DropEvent` · `DropEnterEvent` 같은 Paper의 타입입니다.

텍스트 데이터를 전달하고 읽는 예시입니다.

```tsx
<Draggable mode="transfer" activation="handle"
  getItems={() => [{ "text/plain": "Paper item" }]}>
  <Draggable.Handle aria-label="항목 전달">⠿</Draggable.Handle>
  <Text>전달할 항목</Text>
</Draggable>

<Droppable aria-label="항목 받기"
  getDropOperation={(types, allowed) =>
    types.has("text/plain") && allowed.includes("copy") ? "copy" : "cancel"}
  onDrop={async ({ items }) => {
    for (const item of items) {
      if (item.kind === "text") console.log(await item.getText("text/plain"));
    }
  }}>
  항목을 받는 영역
</Droppable>
```

[contract:primitives.droppable.input-paths]: #
Drop item은 text/file/directory 형태를 지원하는 엔진의 데이터를 전달합니다. 허용 형식과 적용할 데이터 변경은 소비자가 결정합니다. Droppable은 기본 div이고 `as`로 다른 대상을 고릅니다. children 함수는 `{ isDropTarget, isDisabled }`(`DroppableState`)를 받고 data-drop-target도 제공됩니다. 비활성 Droppable은 놓기만 받지 않고 안쪽 내용은 그대로 동작하며, `data-disabled`와 대상에 맞는 투영이 달리고 not-allowed 커서를 보입니다. 키보드 경로는 source에서 Enter로 시작하고, Tab으로 대상 사이를 이동하고, Enter로 놓거나 Escape로 취소합니다. Accessible label과 파일 선택·붙여넣기 같은 제품별 대체 UI는 소비자가 제공합니다.

[contract:primitives.droppable.nesting]: #
Droppable 안에 Droppable을 두면 안쪽이 드래그와 놓기를 받고 바깥은 듣지 못합니다. 바깥은 포인터가 안쪽으로 들어가는 순간 `isDropTarget`이 꺼지고, 안쪽을 벗어나면 다시 켜집니다.

파일을 받는 일은 아래의 [FileDrop](#filedrop)이 맡습니다. Droppable에 들어온 `FileDropItem`을 걸러 `File`로 바꾸는 일을 한 번에 끝내 주는 부품입니다.

## FileDrop

[contract:primitives.filedrop.target]: #
FileDrop은 끌어 놓은 파일만 받는 부품이고, [FileTrigger](press.md#filetrigger)의 놓는 쪽 짝입니다. 같은 `onFiles`를 두 부품에 건네면 눌러서 고른 파일과 끌어 놓은 파일이 한 함수로 끝납니다. Droppable 위에 서므로(`useDroppable`) 기본 div이고, `as`로 다른 대상(`<FileDrop as={Surface}>` · `<Surface as={FileDrop}>`)을 고르며, ref와 native 속성은 그 요소가 받습니다. children은 노드이거나 `{ isDropTarget, isDisabled }`(`FileDropState`)를 받는 함수이고 `data-drop-target`도 달립니다. FileDrop은 아무것도 칠하지 않고(Droppable이 주는 not-allowed 커서뿐입니다) 아무 말도 하지 않으므로 messages에 새 문구가 없습니다. 놓는 것을 받는 길은 `onFiles`이므로 native `onDrop`은 받지 않습니다.

[contract:primitives.filedrop.files]: #
`onFiles`는 받아들인 `File`의 진짜 배열(`Array.isArray`가 참인 `File[]`)을 놓은 순서대로, 한 번에 하나 이상일 때만 받습니다. 글자나 링크를 놓았거나 폴더만 놓았거나 받아들일 파일이 없으면 부르지 않습니다. 폴더는 이번 버전에서 무시합니다 — 폴더를 놓아도 그 안의 파일은 읽지 않고, 파일과 함께 놓은 폴더는 건너뛰고 파일만 받습니다. 파일을 읽는 일은 놓는 순간에 끝나므로 `onFiles`는 놓은 뒤 곧바로(마이크로태스크 하나 뒤) 불립니다.

[contract:primitives.filedrop.multiple]: #
`multiple`이 없으면 받아들인 파일 중 첫 하나만 건넵니다. 선택창이 `multiple` 없이 하나만 고르게 하는 것과 같습니다. `multiple`이면 받아들인 파일을 모두 건넵니다. 첫 하나보다 뒤의 파일은 `accept`에 맞았지만 건네지 않은 것이므로 거절한 파일이 아닙니다(`onReject`에 가지 않습니다).

[contract:primitives.filedrop.accept]: #
`accept`는 input의 `accept` 속성과 같은 문법입니다. 쉼표로 가르고, 앞뒤 공백과 빈 칸은 무시하며, 대소문자는 가리지 않습니다. 항목은 확장자(`.json` — 파일 이름의 끝과 비교합니다), MIME type(`image/png` — `File.type`과 같아야 합니다), 와일드카드(`image/*`) 셋이고, 하나라도 맞으면 받아들입니다. 브라우저가 type을 모르는 파일(`File.type`이 빈 문자열)은 확장자로만 맞을 수 있습니다. `accept`가 없으면 모든 파일을 받아들입니다. FileTrigger의 `accept`와 같은 문자열을 두 부품에 그대로 건네면 됩니다.

[contract:primitives.filedrop.reject]: #
`onReject`는 놓은 파일 중 `accept`에 맞지 않은 것의 배열을 받습니다. 한 번에 하나 이상일 때만 부르고, 받아들인 파일이 있으면 `onFiles` 다음에 부릅니다(같은 놓기에서 둘 다 불릴 수 있습니다). FileDrop은 아무 말도 하지 않으므로 거절한 파일을 사용자에게 알리는 일은 이 콜백을 받은 앱이 합니다. `onReject`를 주면 파일을 끄는 드래그를 놓기 전에 거절하지 않습니다(다음 계약) — 거절한 파일을 말하려면 그 파일이 놓여야 하기 때문입니다.

[contract:primitives.filedrop.drag]: #
파일을 싣지 않은 드래그는 어느 FileDrop에서도 놓을 자리가 아니고(`cancel`) `isDropTarget`도 켜지지 않습니다. `accept`가 무엇이든, 없든 같습니다 — 글자를 끌어 구역 위를 지나가도 구역은 켜지지 않습니다. 파일이 실렸는지는 모든 엔진이 드래그 도중에 알려 주고(`types.hasFiles`), FileDrop은 그것부터 봅니다.

파일을 실은 드래그를 놓기 전에 거절할 수 있는지는 `accept`와 엔진에 달렸습니다. 드래그 도중에 브라우저가 알려 주는 것은 파일의 종류(MIME type)까지이고 이름은 놓아야 알 수 있기 때문입니다.

| 드래그 도중 | 파일에 대해 알려 주는 것 | `accept`가 MIME type·와일드카드뿐일 때 | `accept`에 확장자가 있거나 없을 때 |
| --- | --- | --- | --- |
| Chromium · Firefox | 파일 하나하나의 MIME type(운영체제가 모르는 파일은 종류 없음) | 맞는 type이 하나도 없으면 놓기 전에 거절합니다 | 파일 드래그는 모두 받고, 놓을 때 거릅니다 |
| WebKit | 파일이 있다는 사실뿐, 종류는 없음 | 파일 드래그는 어떤 MIME type에도 맞는 것으로 치고 받습니다 | 위와 같음 |

드래그 도중의 거절은 놓을 때의 거름과 짝입니다 — 둘 다 같은 `accept`로 판단하지만, 거름이 최종입니다. 폴더를 끄는 드래그도 파일을 실은 드래그라 구역이 켜지고, 놓으면 건너뜁니다.

[contract:primitives.filedrop.region]: #
FileDrop은 Droppable과 달리 role도 `tabIndex`도 갖지 않는 자리(region)입니다. 파일은 끌어 놓는 것이지 키로 놓는 것이 아니고, 구역 안에 [FileTrigger](press.md#filetrigger) 같은 버튼을 두는 것이 이 부품의 쓰임이라, 구역 자체가 버튼이면 버튼 안에 버튼이 들어가 Tab 정지가 둘이 됩니다. 키보드로 파일을 고르는 길은 안쪽 버튼이 맡습니다. 비활성은 아래 계약대로 `data-disabled`와 `aria-disabled`를 답니다.

[contract:primitives.filedrop.nesting]: #
FileDrop 안에 FileDrop을 두면 안쪽이 놓기를 받고 바깥은 듣지 못합니다. 안쪽 요소에서 일어난 드래그 이벤트는 React Aria가 거기서 멈추기 때문입니다. 바깥은 포인터가 안쪽으로 들어가는 순간 `isDropTarget`이 꺼지고, 안쪽을 벗어나면 다시 켜집니다. 안쪽이 거절한 파일도 바깥으로 넘어가지 않습니다. 안쪽에 맞지 않는 파일이 바깥의 몫이라면, 안쪽 영역 밖에서 놓는 수밖에 없습니다.

[contract:primitives.filedrop.disabled]: #
`disabled`이면 드래그를 받지 않고 놓아도 `onFiles`가 불리지 않습니다. `data-disabled`와 대상에 맞는 투영(div에는 `aria-disabled`)이 달리고 안쪽 내용은 그대로 동작합니다. Droppable과 같습니다.

한 함수를 두 부품에 건네는 예시입니다. 눌러서 고르는 길과 끌어 놓는 길이 같은 `onFiles`와 `accept`로 끝납니다.

```tsx
import { Button, FileDrop, FileTrigger } from "@studio-baeks/paper-ui";

const upload = (files: File[]) => files.forEach((file) => console.log(file.name));

export const UploadZone = () => (
  <FileDrop accept=".gcode,.g" multiple onFiles={upload} onReject={(files) => console.warn(files.map((file) => file.name))}>
    <Button as={FileTrigger} accept=".gcode,.g" multiple onFiles={upload}>업로드</Button>
  </FileDrop>
);
```

FileDrop은 칠하지 않으므로 모습은 앱의 stylesheet가 `data-drop-target`에 겁니다. 점선 구역과 그 안의 버튼 하나, 그리고 파일을 끄는 동안 테두리가 켜지는 패널이 흔한 두 모양입니다. 점선(`lineRule`의 `dashed`)과 켜진 테두리(`stateStyle.dropTarget`)는 둘 다 토큰의 조각이고, Surface의 prop에는 점선이 없습니다. 아래는 한 파일에 모아 보였지만 `style()`의 두 줄은 앱의 `.css.ts`에 둡니다.

```tsx
import { style } from "@vanilla-extract/css";
import { lineRule, stateStyle, tokens } from "@studio-baeks/paper-ui/tokens";
import { Button, FileDrop, FileTrigger, Stack, Surface, Text } from "@studio-baeks/paper-ui";

export const zone = style([stateStyle.dropTarget, { ...lineRule({ style: "dashed", level: "strong" }), padding: tokens.shape.inset.xl }]);
export const panel = style([stateStyle.dropTarget]);

const add = (files: File[]) => console.log(files.length);

export const Zones = () => (
  <>
    <FileDrop as={Surface} fill="raised" radius="md" className={zone} accept="image/*" multiple onFiles={add}>
      {({ isDropTarget }) => (
        <Stack gap="sm" align="center">
          <Text>{isDropTarget ? "놓으면 올라갑니다" : "사진을 끌어 놓거나"}</Text>
          <Button as={FileTrigger} accept="image/*" multiple onFiles={add}>사진 고르기</Button>
        </Stack>
      )}
    </FileDrop>
    <FileDrop as={Surface} fill="raised" border radius="md" className={panel} accept=".json" onFiles={add}>
      <Text>이 패널 어디에 놓아도 프로젝트 파일을 엽니다.</Text>
    </FileDrop>
  </>
);
```
