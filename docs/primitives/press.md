# Press

Press Primitive는 누르기를 맡는 2차 primitive입니다. 마우스 · 터치 · 키보드 · 보조 기술의 입력을 press 이벤트 하나로 통합하고 native button의 의미론을 지킵니다. 색과 크기는 고르지 않고, 상태를 `data-*` 속성과 children 함수로 노출해 소비자가 스타일을 붙이게 합니다. 입력 정규화는 React Aria에 위임하고, Paper가 공개 API와 상태 연결을 소유합니다(옵션 · 이벤트 타입 · 결과 모두 Paper가 선언합니다).

| 컴포넌트 | Hook | 책임 | 기본값 |
| --- | --- | --- | --- |
| Pressable | usePressable | onPress lifecycle, disabled, focusable, motion, native button props | native button, type=button, motion none. active / focus-visible 상태, 키보드 링 |
| FileTrigger | — | 누르면 파일 선택창을 여는 부품. 숨은 file input, onFiles, accept · multiple · capture · disabled | native button + 보이지 않는 file input. press 장치는 없고 호출자가 올림 |

## Press

[contract:primitives.pressable.input-paths]: #
Pressable은 onPress·onPressStart·onPressEnd·onPressUp·onPressChange와 disabled를 받고, 그 밖에 preventFocusOnPress · cancelOnPointerExit · allowTextSelection을 고를 수 있습니다. usePressable은 같은 옵션만 받고(ref 인자는 없습니다) pressProps·isActive를 반환합니다. Press 이벤트(`PressEvent`)는 마우스·터치·키보드·보조 기술의 입력을 공통 계약으로 전달하고, 한 요소가 처리하면 부모로 올라가지 않습니다 — 받지 않으려면 `continuePropagation()`을 부릅니다([부모로 올라가는 이벤트](#부모로-올라가는-이벤트)). 마우스·터치로 누른 요소는 누름이 끝날 때 focus를 받습니다(Safari는 눌린 button에 focus를 주지 않으므로 Paper가 맞춥니다). `preventFocusOnPress`가 이를 끕니다. Bare button은 Paper의 색·크기·variant를 선택하지 않습니다.

[contract:primitives.pressable.state]: #
Pressable의 children 함수는 isActive·isFocused·isFocusVisible·isDisabled를 받습니다. 상태는 data-active·data-focused·data-focus-visible·data-disabled에도 반영합니다. 눌리는 동안의 순간 상태는 `active`라고 부릅니다 — `pressed`는 선택을 알리는 aria-pressed만 뜻합니다. 소비 앱은 data 속성에 연결된 class 스타일을 작성합니다. hover는 상태로 노출하지 않습니다 — hover 색은 CSS의 몫이고, 눌리는 자리에 색을 입히는 [Paint](paint.md#paint--accent--variant)의 `hoverable`이 그립니다.

[contract:primitives.pressable.ring]: #
Pressable은 키보드 포커스를 `useFocusRing`으로 스스로 판정하고 링도 그 판정(`data-focus-visible`)에서 스스로 그립니다. 그래서 포인터로 포커스한 Pressable에는 링이 없고, 브라우저의 `:focus-visible` 판단과 갈리지 않습니다. `as`에 부품을 주면(`<Pressable as={Selectable}>`) 그 요소의 링도 Pressable이 맡습니다. 판정이 없는 부품과 요소는 전역 baseline(`:where(:focus-visible)`)이 링을 그립니다.

[contract:primitives.pressable.motion]: #
`motion`은 누르는 동안의 모습을 고릅니다. 기본 `none`은 아무것도 입히지 않고, `press`는 눌리는 동안 대상을 눌림 한 단계(`motion.press`의 변위)만큼 내려앉히고 포인터 커서를 주며 비활성 대상에 비활성의 모습(흐림 · `not-allowed`)을 줍니다. 마우스와 키보드의 눌림이 모두 `:active`와 `data-active`로 같은 모습을 얻으므로 Enter도 포인터처럼 내려앉습니다. 이 class는 색도 전이도 정하지 않습니다 — 전이는 요소가 `transition()`으로 묶고, 색은 [Paint](paint.md)가 입힙니다. usePressable은 같은 `motion`을 받아 `pressProps`의 className에 싣습니다. Button · IconButton이 `motion="press"`를 씁니다.

[contract:primitives.pressable.focusable-disabled]: #
`focusable`을 준 비활성 Pressable은 Tab 정지에 남아 `aria-disabled`를 달고, press도 click도 일으키지 않습니다([공통 계약](README.md#공통-계약)).

[contract:primitives.pressable.one-click]: #
press 한 번은 입력과 플랫폼에 상관없이 대상의 click 한 번입니다. React Aria는 자신이 처리하는 키에서 브라우저의 click을 막습니다. `type=button`의 Space와 Mac이 아닌 플랫폼의 Enter가 그렇습니다. Mac의 Enter는 React Aria가 브라우저에 맡기지만 브라우저는 그 click을 키를 누르는 때 냅니다. click이 focus를 옮기면(Floating.Trigger가 패널을 열 때) 누른 요소가 key up을 받지 못해 press가 사라지므로, Paper는 `type=button`인 button의 Enter도 막고 press가 끝날 때 click을 냅니다. Pressable은 이렇게 막힌 click과, 키 활성화가 없는 요소가 받지 못하는 click을 대신 냅니다. 그래서 대상의 `onClick`은 마우스 · 터치 · 키보드 · 보조 기술 어느 입력에서나 한 번 실행됩니다. submit 버튼과 링크의 click은 브라우저가 내므로 겹치지 않습니다.

[contract:primitives.pressable.target]: #
Pressable은 `as`로 렌더 대상을 고릅니다. 기본은 `<button type="button">`이고, bare reset class는 이 경우에만 답니다. `disabled`는 대상에 따라 갈려 [공통 계약](README.md#공통-계약)의 투영을 따릅니다 — `<Pressable as="div">`는 `role="button"`과 tabIndex 0을 얻고 비활성이면 `aria-disabled`가 됩니다. `<Paint as={Pressable} disabled>`처럼 다른 primitive가 감싸도 같은 button이 비활성이 됩니다. `as`에 부품을 주면 그 부품이 press 장치를 얻습니다. `<Pressable as={Selectable}>`과 `<Pressable as={Floating.Trigger}>`가 그 예이고, 부품에 `onPress` · `data-active` · `data-focus-visible`과 마우스·터치 뒤의 focus가 붙습니다. `disabled`와 ref는 대상으로 전달됩니다. 부품은 click만 받고 press 한 번은 늘 click 한 번이라, 한 요소에 press 장치는 하나이고 부품의 동작(선택, 열기)은 한 번만 일어납니다. children 함수는 `PressableState`만 받으며 부품의 state와 합쳐지지 않습니다.

Atom의 모습을 행동에 입히는 길도 같은 `as`이고 방향은 하나입니다. 부품에 Button의 모습을 입히려면 `<Button as={Floating.Trigger}>`처럼 Button에 부품을 줍니다. Button은 늘 Pressable 하나로 그려져 부품 위에도 press 장치가 한 벌이고, 부품의 동작은 그대로입니다. 반대(`<Floating.Trigger as={Button}>`)는 한 요소에 press 장치가 둘이 되므로 개발 모드 오류입니다([Atoms](../atoms/README.md#as--같은-자리의-역할을-바꾸는-축)).

```tsx
<Pressable as={Selectable} onPress={log}>
  {({ isActive }) => isActive ? "누르는 중" : "선택"}
</Pressable>
```

직접 구현한 button에 press 행동을 연결하는 예시입니다. pressProps에 ref와 상태 attribute가 들어 있어 따로 쓰지 않습니다.

```tsx
const { pressProps, isActive } = usePressable({ onPress: save });

return <button {...pressProps} type="button">{isActive ? "저장 중…" : "저장"}</button>;
```

## FileTrigger

[contract:primitives.filetrigger.target]: #
FileTrigger는 누르면 파일 선택창을 여는 부품입니다. native button 하나와 그 곁의 숨은 file input(`hidden` · `tabIndex=-1`)을 그립니다. 포커스와 키보드는 button이 받고, input은 Tab 순서와 접근성 트리에 들지 않습니다. ref와 native 속성은 button이 받고, `as`로 다른 태그를 줄 수도 있습니다. 선택창을 여는 일은 press이므로 Press에 서고, Pressable 위에 서는 다른 부품처럼 press 장치는 호출자가 올립니다.

[contract:primitives.filetrigger.open]: #
button을 누르면(마우스 · 터치 · Enter · Space · 보조 기술 어느 입력이든 click 한 번) input의 선택창이 한 번 열립니다. 호출자의 `onClick`이 먼저 실행되고 `preventDefault()`를 부르면 열지 않습니다. 선택창은 사용자의 입력이 만든 click 안에서만 열리므로 button의 click 말고 다른 길로 여는 방법은 없습니다.

[contract:primitives.filetrigger.files]: #
고르면 `onFiles`가 고른 `File`의 진짜 배열(`Array.isArray`가 참인 `File[]`)을 한 번 받습니다. 곧바로 input을 비우므로 같은 파일을 연달아 두 번 골라도 두 번 다 `onFiles`가 불립니다. 선택창을 고르지 않고 닫으면(빈 선택) `onFiles`는 불리지 않습니다. 비운 뒤에도 `File` 객체는 그대로 쓸 수 있습니다. 같은 이유로 `name`은 받지 않습니다 — 비운 input은 폼에 아무것도 싣지 못하므로, 폼으로 파일을 보내는 자리는 `Field type="file"`입니다.

[contract:primitives.filetrigger.input-props]: #
`accept` · `multiple` · `capture`(`user` · `environment`)는 input으로 가고, 나머지 속성과 className · style은 button으로 갑니다. 폴더 고르기(`webkitdirectory`)는 지원하지 않습니다.

[contract:primitives.filetrigger.disabled]: #
`disabled`는 button과 input에 함께 걸리고 `data-disabled`를 답니다. 막힌 press는 선택창을 열지 않습니다. `focusable`로 Tab 정지에 남긴 비활성(로딩 중인 Button)도 click 차단이 먼저 멈춰 열지 않습니다.

[contract:primitives.filetrigger.bubbling]: #
선택창을 여는 click은 input에서 시작해 위로 올라가므로, 가만두면 클릭을 듣는 부모(행 전체를 누르는 카드)가 한 번 누른 것을 두 번 듣습니다. input이 그 click을 자기 자리에서 멈춥니다. Pressable 위에서는 마우스로 누른 click이 원래 부모에 닿지 않으므로([부모로 올라가는 이벤트](#부모로-올라가는-이벤트)) 이 일은 부품 혼자 설 때 보입니다.

[contract:primitives.filetrigger.press]: #
FileTrigger에는 press 장치가 없습니다. 눌림의 모습과 키보드 링이 필요하면 `<Pressable as={FileTrigger}>`로, Atom의 모습까지 필요하면 `<Button as={FileTrigger}>` · `<IconButton as={FileTrigger}>`로 올립니다. press 한 번은 늘 click 한 번이라 선택창은 한 번만 열립니다.

```tsx
import { Button, FileTrigger, IconButton, Icon } from "@studio-baeks/paper-ui";

const upload = (files: File[]) => files.forEach((file) => console.log(file.name));

export const Uploads = () => (
  <>
    <Button as={FileTrigger} accept=".gcode,.g" multiple onFiles={upload}>업로드</Button>
    <IconButton as={FileTrigger} aria-label="파일 올리기" onFiles={upload}>
      <Icon><path d="M12 5v14M5 12h14" /></Icon>
    </IconButton>
  </>
);
```

끌어 놓는 자리는 [Droppable](drag.md)이 맡고 FileTrigger는 누르는 쪽만 맡습니다. 두 길이 같은 한 함수로 끝나게 하면 됩니다 — 끌어 놓은 `FileDropItem`은 `getFile()`로 `File`이 되고, 선택창은 이미 `File[]`을 줍니다.

```tsx
import { Button, Droppable, FileTrigger, type DropEvent } from "@studio-baeks/paper-ui";

const upload = (files: File[]) => files.forEach((file) => console.log(file.name));

const drop = async ({ items }: DropEvent) => {
  const files = await Promise.all(items.flatMap((item) => (item.kind === "file" ? [item.getFile()] : [])));
  upload(files);
};

export const UploadZone = () => (
  <Droppable onDrop={drop}>
    <Button as={FileTrigger} accept=".gcode" multiple onFiles={upload}>업로드</Button>
  </Droppable>
);
```

## 부모로 올라가는 이벤트

[contract:primitives.pressable.propagation]: #
Pressable과 그 위에 선 Button · IconButton은 React Aria의 동작을 그대로 따릅니다. 요소가 누름을 처리하면 그 입력을 나른 DOM 이벤트의 일부가 요소에서 멈춥니다. 멈춘 이벤트는 부모의 React handler(`onClick` · `onPointerDown` · `onMouseDown` …)에도, `document`에 bubble 단계로 단 native listener에도 닿지 않습니다. capture 단계의 listener(`document`의 capture, 부모의 `onClickCapture`)는 모두 듣습니다. 일반 `<button>`은 아무것도 멈추지 않습니다.

| 입력 | 부모와 `document`의 bubble에 닿음 | 멈춤 |
| --- | --- | --- |
| 마우스 · 터치 | `pointerup` · `mouseup` | `pointerdown` · `mousedown` · `click` |
| 키보드(Enter · Space) | `click` · `keyup` | `keydown` |
| `element.click()`(보조 기술) | 없음 | `click` |

그래서 행 전체를 누르는 카드의 `onClick`이나 `document`의 바깥 클릭 listener는, 그대로 두면 마우스로 누른 Button 위에서 듣지 못합니다.

[contract:primitives.pressable.propagation-way-out]: #
통과시키려면 요소의 press 콜백에서 `continuePropagation()`을 부릅니다. `onPress` · `onPressEnd` · `onPressUp`에서 부르면 `click`이, `onPressStart`에서 부르면 마우스 · 터치의 `pointerdown`과 키보드의 `keydown`이 올라갑니다. `element.click()`의 `click`은 네 콜백 어디서 불러도 올라갑니다. `mousedown`은 어느 콜백에서 불러도 올라가지 않으므로 `pointerdown`을 듣거나 capture 단계에서 듣습니다. 바깥 클릭처럼 요소를 고칠 수 없는 listener는 capture로 답니다. Button · IconButton의 타입에는 press 콜백이 없으므로 `<Button as={Pressable} onPress={…}>`로 답니다.

행 전체를 누르는 카드 안의 Pressable과 Button이 click을 올려 보내는 예시입니다.

```tsx
import { Button, Pressable, Surface, type PressEvent } from "@studio-baeks/paper-ui";

const passOn = (event: PressEvent) => event.continuePropagation();

export const Row = ({ onOpen }: { onOpen: () => void }) => (
  <Surface onClick={onOpen}>
    <Pressable onPress={passOn}>행 안의 버튼</Pressable>
    <Button as={Pressable} onPress={passOn}>행 안의 Button</Button>
  </Surface>
);
```

[contract:primitives.pressable.hook-bare]: #
Hook에는 native button의 의미론과 attribute 기본값이 포함되지 않습니다. 직접 조립하는 소비자가 native 태그·type·label을 연결합니다. 다른 hook의 props와는 `mergeProps`로 합칩니다([합성 도구](README.md#합성-도구)).
