# Tooltip

Tooltip은 컨트롤을 가리키거나 컨트롤에 키보드로 닿으면 뜨는 짧은 글입니다. 글자 없는 버튼이 무엇을 하는지, 막힌 버튼이 왜 막혔는지처럼 한두 문장을 곁에 띄웁니다. [Floating](../primitives/float.md)의 popover 위에 서서 `role="tooltip"`을 갖고, 포커스를 가져가지 않으며, 열고 닫는 시간과 Escape를 이 부품이 맡습니다. 클릭할 것이 든 층은 Tooltip이 아니라 Floating입니다.

| 부품 | 하는 일 | 주요 prop |
| --- | --- | --- |
| `Tooltip` | 열린 상태와 시간을 쥔 뿌리 | open · defaultOpen · onOpenChange · openDelay · closeDelay · placement · disabled |
| `Tooltip.Trigger` | 가리키는 대상. `aria-describedby`로 글에 이어집니다 | `<IconButton as={Tooltip.Trigger}>`처럼 Atom에 `as`로 건네거나, `<Tooltip.Trigger as="span">`으로 감쌉니다 |
| `Tooltip.Content` | 글이 든 상자. `role="tooltip"` | 글만 둡니다 |

```tsx
import { Icon, IconButton, Tooltip } from "@studio-baeks/paper-ui";

export function SaveButton({ onSave }: { onSave: () => void }) {
  return (
    <Tooltip>
      <IconButton as={Tooltip.Trigger} aria-label="Save" onClick={onSave}>
        <Icon><path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6" /></Icon>
      </IconButton>
      <Tooltip.Content>Saves the file</Tooltip.Content>
    </Tooltip>
  );
}
```

## 구조

[contract:components.tooltip.anatomy]: #
`Tooltip`은 뿌리이고 `Tooltip.Trigger`와 `Tooltip.Content`가 그 안에 섭니다. Trigger는 `as`로 대상을 고릅니다 — 보통은 Atom이 `as={Tooltip.Trigger}`로 부품을 받아 자기 요소 그대로 서고, Trigger 자신은 `button`이 기본이고 `type="button"`이 붙어 폼을 제출하지 않습니다. Content는 보이는 상자에 `role="tooltip"`을 달고, 열려 있는 동안 Trigger는 `aria-describedby`로 그 상자의 id를 가리킵니다. 호출자가 준 `aria-describedby`가 있으면 그 뒤에 이어 붙고, 닫혀 있으면 Trigger에는 `aria-describedby`가 없고 Content는 아무것도 그리지 않습니다. `ref`와 네이티브 attribute는 의미를 지닌 요소(Trigger의 대상, Content의 상자)로 가고, `className` · `data-testid`는 그 부품의 보이는 상자로 갑니다. `Tooltip`의 뿌리 밖에서 쓴 부품은 오류를 냅니다.

[contract:components.tooltip.name]: #
Tooltip은 이름을 짓거나 풀어 쓸 뿐 접근 가능한 이름을 대신하지 않습니다. 글자 없는 `IconButton`에는 Tooltip이 있어도 `aria-label`이 필요하고, 열려 있을 때도 버튼의 이름은 `aria-label` 그대로입니다. Tooltip의 글은 그 이름에 덧붙는 설명(`aria-describedby`)으로 읽힙니다.

## 상태

[contract:components.tooltip.state]: #
`open` · `defaultOpen` · `onOpenChange`가 controlled와 uncontrolled 상태를 고릅니다(Floating의 상태와 같은 규칙입니다). controlled에서는 시간이 지나도 `open`이 바뀌어야 열리고, 소유자에게는 `onOpenChange`로 알립니다. `disabled`이면 열리지 않고, 열려 있다가 `disabled`가 되면 닫히며, Trigger의 `aria-describedby`도 사라집니다.

## 여는 방법

[contract:components.tooltip.opening]: #
마우스나 펜으로 가리키면 `openDelay` 뒤에 열리고(기본은 `MOTION.enter`의 200ms), 그 사이에 포인터가 나가면 열리지 않습니다. 키보드 포커스는 기다리지 않고 바로 엽니다. 포커스는 `:focus-visible`일 때만 열며, 마우스를 눌러 생긴 포커스는 열지 않습니다. 포인터가 나가거나 포커스가 빠지면 `closeDelay` 뒤에 닫힙니다(기본은 `MOTION.exit`의 100ms). 두 시간은 밀리초이고 `0`이면 기다리지 않습니다. Motion 역할에는 가리킨 뒤 기다리는 시간이 따로 없어서 가장 가까운 기간 역할을 빌렸습니다.

[contract:components.tooltip.touch]: #
터치로는 가리켜서 열리지 않습니다. Tooltip은 포인터와 키보드를 쓰는 사람을 위한 힌트이므로, 터치하는 사람에게도 꼭 필요한 정보는 Tooltip에만 두지 않고 화면의 글이나 `aria-label`로 둡니다.

[contract:components.tooltip.hoverable]: #
포인터가 Trigger에서 Content로 옮겨 가는 동안 닫히지 않습니다(WCAG 1.4.13). Content 위에 있는 동안 열린 채 머물고, Content에서도 나가면 `closeDelay` 뒤에 닫힙니다.

[contract:components.tooltip.escape]: #
Escape는 Tooltip을 닫되 포커스를 옮기지 않습니다. 열려 있는 Tooltip이 먹은 Escape는 거기서 멈추므로, Tooltip이 든 Dialog나 [Menu](menu.md)는 그 Escape로 닫히지 않고 다음 Escape로 닫힙니다.

## 내용

[contract:components.tooltip.content]: #
Content는 글만 둡니다. 눌러야 하는 요소(링크 · 버튼 · 입력)를 넣으면 개발 오류(`[paper-ui] Tooltip.Content must not hold interactive elements: a tooltip is text that names or describes its trigger.`)를 한 번 냅니다. Content는 포커스를 받는 요소가 아니고 포커스를 가져가지도 않습니다. 눌러야 하는 것이 든 층은 [Floating](../primitives/float.md)의 popover입니다.

## 막힌 컨트롤

[contract:components.tooltip.disabled]: #
비활성 컨트롤은 포인터 이벤트와 포커스를 받지 못하므로, `disabled` 버튼에 곧바로 Trigger를 주면 Tooltip이 뜨지 않습니다. 막힌 이유를 보여야 하면 `<Tooltip.Trigger as="span">`으로 컨트롤을 감쌉니다. 감싸는 span이 포인터를 듣고(막힌 컨트롤 위를 덮어 모든 엔진에서 듣습니다), 막힌 컨트롤이 든 span에서도 Tooltip이 열립니다. 막힌 컨트롤은 포커스를 받지 못하므로 이 경우 Tooltip은 포인터로만 열립니다 — 키보드 사용자에게도 이유가 필요하면 `disabled` 대신 `aria-disabled`로 막고 포커스가 닿게 합니다.

## 모습

면은 Toast와 Floating의 popover가 쓰는 `raised`에 테두리와 `md` 모서리이고, 글은 `caption`입니다. 떠 있는 것이라 Floating의 그림자를 갖습니다. 폭은 내용만큼이고 `lg`를 넘으면 줄을 바꾸며 창 폭을 넘지 않습니다. 기본 자리는 Trigger의 위(`top`)이고 공간이 모자라면 반대쪽으로 뒤집힙니다. 간격은 `xs`입니다.

[contract:components.tooltip.forced-colors]: #
강제 색상에서는 면과 그림자가 사라지므로 Tooltip은 `CanvasText`의 실선 가장자리를 한 줄 두께로 그립니다. Floating의 다른 면과 같은 규칙입니다.

## 싣지 않은 모습

- **검은 알약.** `theme="inverse"` 면에 흰 글자의 짙은 알약으로, 많은 시스템의 Tooltip이 이 모습입니다. 이 시스템은 떠 있는 것에 `raised` 카드와 그림자를 주는 모습을 골랐고(Toast · Menu · Floating과 같습니다) 반전 면은 모양의 문제라서 보류했습니다. 쓸지는 사용자가 정합니다.

## 들어 있지 않은 것

- 여러 Tooltip을 묶어 두 번째부터 기다림 없이 여는 방식(warm-up)
- 눌러야 하는 것이 든 층(그것은 Floating입니다)
- 터치 길게 누르기
