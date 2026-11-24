# Menu

Menu는 버튼이 여는 행동 목록입니다. 버튼을 누르면 항목(아이콘 · 힌트 · 위험 · 비활성)과 켜고 끄는 항목, 묶음 제목, 나눔선이 든 목록이 열리고, 항목을 고르면 닫힙니다. [Floating](../primitives/float.md)의 popover 위에 서서 `role="menu"`를 갖고, 방향키 · Home · End · 글자 입력으로 움직입니다. 직접 만든 `Floating.Content` 안에 버튼을 늘어놓은 목록에는 이 키보드가 없어서 만든 부품입니다.

| 부품 | 하는 일 | 주요 prop |
| --- | --- | --- |
| `Menu` | 열린 상태를 쥔 뿌리 | open · defaultOpen · onOpenChange |
| `Menu.Trigger` | 여는 버튼. `aria-haspopup="menu"` | `<Button as={Menu.Trigger}>`처럼 Atom에 `as`로 건넵니다 |
| `Menu.Content` | 목록. `role="menu"` | placement · `aria-label`(없으면 여는 버튼이 이름을 줍니다) |
| `Menu.Item` | 행동 하나. `role="menuitem"` | icon · hint · onSelect · danger · disabled · closeOnSelect |
| `Menu.CheckItem` | 켜고 끄는 행동. `role="menuitemcheckbox"` | checked · defaultChecked · onCheckedChange · closeOnSelect |
| `Menu.Heading` | 묶음 제목. 항목이 아닙니다(`role="presentation"`) | |
| `Menu.Divider` | 나눔선 | |

```tsx
import { Button, Icon, Menu } from "@studio-baeks/paper-ui";

export function FileMenu({ onRename, onDelete }: { onRename: () => void; onDelete: () => void }) {
  return (
    <Menu>
      <Button as={Menu.Trigger} variant="hairline">Actions</Button>
      <Menu.Content>
        <Menu.Heading>File</Menu.Heading>
        <Menu.Item icon={<Icon><path d="M7 3h7l4 4v14H7z" /></Icon>} hint="F2" onSelect={onRename}>Rename</Menu.Item>
        <Menu.CheckItem defaultChecked>Notifications</Menu.CheckItem>
        <Menu.Divider />
        <Menu.Item danger onSelect={onDelete}>Delete</Menu.Item>
      </Menu.Content>
    </Menu>
  );
}
```

## 역할

[contract:components.menu.roles]: #
`Menu.Content`는 `role="menu"`이고 항목은 `role="menuitem"`, 켜고 끄는 항목은 `role="menuitemcheckbox"`로 `aria-checked`가 켜짐 · 꺼짐을 말합니다. 목록의 이름은 여는 버튼이 줍니다(`aria-labelledby`가 버튼의 id를 가리킵니다). `aria-label`을 주면 그것이 이름이 되고, 둘 다 없으면 Floating의 개발 오류가 한 번 납니다. 여는 버튼의 `aria-haspopup="menu"`는 [Floating.Trigger의 값을 호출자가 덮는 규칙](../primitives/float.md)으로 줍니다. `Menu.Heading`은 `role="presentation"`이라 항목으로 읽히지 않습니다. 스위치 같은 컨트롤을 `menuitem` 안에 넣지 않습니다 — 스위치가 든 줄은 `Menu.CheckItem`입니다. `ref`와 네이티브 attribute는 의미를 지닌 요소(`Menu.Content`의 목록 상자, 항목의 `<button>`)로 가고, `className` · `data-testid`는 그 부품의 보이는 상자로 갑니다. `Menu`의 뿌리 밖에서 쓴 부품은 오류를 냅니다.

## 키보드

[contract:components.menu.keyboard]: #
여는 버튼에서는 Enter · Space · 아래쪽 화살표가 메뉴를 열고 첫 항목에 포커스를 두며, 위쪽 화살표는 열고 마지막 항목에 포커스를 둡니다. 열린 목록에서 위 · 아래 화살표는 이전 · 다음 항목으로, Home · End는 처음 · 마지막 항목으로 포커스를 옮기고 끝에서 돌아 나가지 않고 멈춥니다. 방향 키 처리는 [RovingFocus](../primitives/focus.md)의 것입니다. 비활성(`disabled`) 항목은 APG의 권고와 달리 포커스도 받지 않고 방향키 순서에서 건너뜁니다 — 항목마다 포커스 대상이 하나뿐이라 따로 길을 만들지 않기 위해서입니다. 항목을 고르면(클릭 · Enter · Space) `onSelect`가 불리고 목록이 닫힙니다. `Menu.CheckItem`은 값을 `onCheckedChange`로 알리고 열린 채 남습니다 — 스위치 줄 여러 개를 이어서 바꾸기 때문입니다. 두 항목 모두 `closeOnSelect`로 이 기본값을 바꿉니다.

## 글자 입력으로 이동

[contract:components.menu.typeahead]: #
목록에서 글자를 치면 그 글자로 시작하는 다음 항목으로 포커스가 갑니다(대소문자를 가리지 않고 항목의 글자를 읽으며, 비활성 항목은 건너뜁니다). 500ms 안에 이어 친 글자는 한 단어로 모여 그 단어로 시작하는 항목을 찾고, 쉬면 처음부터 다시 시작합니다. 같은 글자를 거듭 치면 그 글자로 시작하는 항목을 차례로 돕니다. 단어 중간이 아니면 Space는 글자가 아니라 항목을 누르는 키입니다.

## 포커스

[contract:components.menu.focus]: #
메뉴는 열리면 포커스를 가져가고(첫 항목, 또는 위쪽 화살표로 열었으면 마지막 항목) 닫히면 여는 버튼에 돌려줍니다. Escape는 닫고 포커스를 여는 버튼에 돌려줍니다. 포커스가 목록 밖으로 나가면(Tab) 닫습니다 — 다음 Tab 순서로 가는 것은 브라우저가 하는 일입니다. 여는 버튼을 다시 누르면 닫힙니다.

## 모습

면은 `raised`에 테두리와 `md` 모서리와 `xs` 안쪽 여백이고 떠 있는 것이라 Floating의 그림자를 갖습니다. 폭은 `md`(160px)부터 `xl`(360px)까지이며 좁은 화면에서는 창 폭을 넘지 않고, 항목의 글자가 길면 말줄임합니다. 항목은 `sm` 높이의 `ghost` 버튼이고 모서리는 `rounded`이며, `danger`는 `error` 계열 글자입니다. 힌트는 항목 끝에 작은 글자로, 켜고 끄는 항목의 체크는 앞 칸에 앉습니다. 메뉴 안에 앞 칸을 가진 항목(아이콘이나 체크)이 하나라도 있으면 나머지 항목도 그 칸만큼 비워 두어 글자가 한 줄에서 시작합니다. 묶음 제목은 항목의 앞 칸이 시작하는 왼쪽 끝에 맞춥니다.

## 들어 있지 않은 것

- 하위 메뉴
- `items` 배열로 만드는 방식(항목은 `Menu.Item`을 늘어놓습니다)
- 오른쪽 클릭 메뉴
