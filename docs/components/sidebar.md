# Sidebar

Sidebar는 내비게이션 `<nav>`입니다. 넓은 화면에서는 화면 옆에 붙어 따라오는 레일이고, `collapseBelow` breakpoint 아래에서는 스크림과 함께 미끄러져 나오는 서랍이 됩니다. 항목(`Sidebar.Item`)과 묶음(`Sidebar.Group`), 구분선(`Sidebar.Divider`), 아래에 서는 자리(`Sidebar.Footer`)로 짭니다.

| 부품 | 하는 일 | 주요 prop |
| --- | --- | --- |
| `Sidebar` | `<nav>` 뿌리. 레일이자 서랍 | label · open · defaultOpen · onOpenChange · collapseBelow · offset · width · size |
| `Sidebar.Item` | 항목. Button 위에 서므로 `as`로 Link · `a` · `button`을 받습니다 | as · current · icon · badge · accent · variant · shape · disabled |
| `Sidebar.Group` | 제목을 가진 묶음. 접을 수 있습니다 | title · collapsible · open · defaultOpen · onOpenChange |
| `Sidebar.Divider` | 구분선 | — |
| `Sidebar.Footer` | 구분선으로 시작해 레일 아래에 서는 자리 | — |

```tsx
import { useState } from "react";
import { Icon, IconButton, Sidebar } from "@studio-baeks/paper-ui";

export function Shell({ upload }: { upload: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <IconButton aria-label="메뉴" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
        <Icon><path d="M4 6h16M4 12h16M4 18h16" /></Icon>
      </IconButton>

      <Sidebar id="main-nav" label="Main" open={open} onOpenChange={setOpen} offset="3.5rem">
        <Sidebar.Group title="Printer">
          <Sidebar.Item as="a" href="/" current icon={<Icon><path d="M4 11 12 4l8 7v9H4z" /></Icon>}>Dashboard</Sidebar.Item>
        </Sidebar.Group>
        <Sidebar.Footer>
          <Sidebar.Item onClick={upload}>Upload</Sidebar.Item>
        </Sidebar.Footer>
      </Sidebar>
    </>
  );
}
```

[contract:components.sidebar.landmark]: #
뿌리는 `label`로 이름을 받는 `<nav>`이고 ref를 그대로 전달합니다. 제목을 준 `Sidebar.Group`은 `role="group"`이며 그 제목이 이름이 됩니다. 제목이 없는 Group은 항목을 쌓는 래퍼일 뿐이라 role이 없습니다.

[contract:components.sidebar.fold]: #
`Sidebar.Group`에 `collapsible`을 주면 제목은 그대로 글자로 남고, 제목 줄 끝에 작은 ghost 아이콘 버튼(xs)이 붙어 접습니다. 제목이 꼭 있어야 하고, 없으면(빈 문자열 포함) 개발 중에 오류를 냅니다. 버튼은 제목이 이름(`aria-labelledby`)이 되고, `aria-expanded`와 `aria-controls`로 항목 목록에 이어지며, 안의 화살표는 열리면 아래를, 접히면 끝 쪽(RTL에서는 반대)을 가리킵니다(줄어든 모션에서도 돌아갑니다). 제목 줄 높이는 이 버튼의 높이이고 제목 글자는 항목 글자와 같은 선에서 시작합니다. 제목이 길면 접히는 Group이든 아니든 한 줄에서 줄임표로 잘립니다. 접힌 목록은 `hidden`이라 항목이 탭 순서와 접근성 트리에서 빠집니다. `open` · `defaultOpen`(기본 열림) · `onOpenChange`로 제어와 비제어 모두 쓸 수 있습니다. `collapsible`이 아닌 Group은 그대로 제목만 있는 `role="group"`입니다.

[contract:components.sidebar.current]: #
`Sidebar.Item`은 Button 위에 서므로 `as`로 라우터 Link, `a`, `button`을 받습니다. 항목은 모두 `ghost`이고, `current`이면 `aria-current="page"`를 달아 고른 모습(soft 면을 선 한 줄이 두른 것, `framed`와 같은 모습)이 되며 글자가 `strong`이 됩니다. 포인터가 올라간 항목은 tint만 얹히고 선이 없어서, 현재 항목과 헷갈리지 않습니다. 크기는 Sidebar의 `size`(기본 `sm`, 36)를 따릅니다. `icon`은 앞에, `badge`는 줄의 끝에 앉습니다. `accent` · `variant` · `shape`(기본 rounded)는 덮어쓸 수 있습니다.

[contract:components.sidebar.forced-colors]: #
forced colors에서는 soft 면과 선이 사라지므로 현재 항목이 Highlight 면에 HighlightText 글자가 되고, 현재가 아닌 항목은 그렇지 않습니다.

[contract:components.sidebar.rail]: #
breakpoint 이상에서는 레일입니다. `offset` 아래에 sticky로 붙고, 높이는 뷰포트에서 `offset`을 뺀 만큼이며, 넘치면 안에서 스크롤합니다. 레일의 끝 쪽 가장자리에 `border.base` 선 하나가 걸리고 스크롤바는 그 선 안쪽에 앉습니다. 폭은 `width`(Dimension, 기본 `lg`)입니다.

[contract:components.sidebar.drawer]: #
breakpoint 아래에서는 서랍입니다. `collapseBelow="always"`면 폭과 상관없이 늘 서랍이라, 메뉴 버튼으로만 여는 앱이나 틀 안의 미리보기에 씁니다. 화면 시작 쪽에 fixed로 서고(RTL에서는 거울처럼 반대편), 폭은 레일보다 좁아지지 않는 선에서 화면 끝에 `layout.gap.3xl`(48)을 남기며 `dimension.width.xl`(360)까지 넓어집니다 — 폰에서는 화면 대부분을 쓰고, 남은 띠는 눌러서 닫는 스크림입니다. 닫혀 있으면 화면 밖에 있으면서 `inert`라 포커스도 읽기 도구도 닿지 않고, 스타일도 `visibility: hidden`이라 자바스크립트가 붙기 전의 서버 HTML에서도 포커스가 닿지 않습니다(닫는 움직임이 끝날 때 숨고, 열 때는 곧바로 보입니다). 열리면 제자리로 들어오고 포커스를 서랍 안에 가두며(Tab은 끝에서 처음으로 돌아옵니다), 서랍 바깥의 페이지는 `inert`가 됩니다(아래 모달 문단). 서랍 안에서 연 팝오버는 서랍보다 위에 뜹니다. 닫으면 포커스를 서랍을 연 요소로 돌려주고, 서랍이 열린 채 창이 넓어져 레일이 되는 것은 닫힘이 아니라서 포커스를 옮기지 않습니다. 열려 있는 동안 페이지 스크롤은 잠기고, 아래 여백은 기기의 safe area를 지킵니다. 움직임은 Motion의 `state` 역할이라 줄인 모션에서도 이동은 남습니다.

[contract:components.sidebar.drawer-inert]: #
서랍이 열려 있는 동안 서랍과 스크림을 뺀 페이지 전체는 `inert`입니다. 포인터도 Tab도 읽기 도구도 닿지 않고, 닫히면 곧바로 되돌아옵니다. `aria-modal`은 달지 않습니다 — 같은 `<nav>`가 넓은 화면에서는 모달이 아닌 레일이라, 서랍일 때만 의미를 바꾸지 않고 내비게이션 landmark로 남습니다. 포커스는 서랍 안에 갇히고(Tab은 끝에서 처음으로 돌아옵니다) Escape가 닫습니다. `inert`를 모르는 브라우저에서는 `aria-hidden`으로 대신 숨깁니다. 서랍 안에서 연 팝오버와 대화상자는 서랍과 같은 방식으로 앞에 서므로 닿습니다.

[contract:components.sidebar.scrim]: #
스크림은 대화상자의 스크림과 같은 움직임으로 나타나고 사라집니다 — 서랍이 열리면 Motion의 `enter` 역할로 투명에서 나타나고, 닫히면 `exit` 역할로 사라질 때까지 남습니다. 사라지는 동안에는 포인터를 받지 않아 뒤의 페이지가 곧바로 눌리고, 줄인 모션에서는 움직임 없이 바로 나타나고 사라집니다. 새 duration은 없습니다.

[contract:components.sidebar.open-owned-by-app]: #
열림은 앱의 것입니다. 서랍이 열려 있는 채 창이 좁아지거나 넓어져도 `open`은 그대로입니다 — 서랍이 레일이 되는 것은 닫힘이 아니라서 `onOpenChange`를 부르지 않습니다. 메뉴 버튼을 가진 앱이 좁아진 뒤에는 닫혀 있기를 바란다면 열림을 breakpoint에 직접 묶어야 합니다.

[contract:components.sidebar.dismiss]: #
서랍은 서랍 안(또는 포커스가 없는 페이지)에서 누른 Escape, 스크림 누르기, `Sidebar.Item` 누르기 어느 것으로든 `onOpenChange(false)`를 부릅니다. 항목을 누르면 닫히지만, 항목을 거치지 않는 경로 변경(뒤로 가기 같은)은 서랍이 알 수 없어서 앱이 `open`을 직접 닫아야 합니다. `preventDefault`된 누르기와 Ctrl · Cmd · Shift · Alt를 쥔 누르기, 기본 버튼이 아닌 누르기는 서랍을 닫지 않습니다. 서랍 안에서 연 대화상자가 Escape를 받지 않는 설정이면 그 Escape는 서랍도 닫지 않습니다. 레일일 때는 항목을 눌러도 아무것도 부르지 않습니다. 열기 버튼은 앱의 것입니다 — `aria-expanded`와 `aria-controls`를 직접 이어 주고, Sidebar는 `id`를 받습니다.

[contract:components.sidebar.footer]: #
`Sidebar.Footer`는 `Sidebar.Divider`로 시작하므로 그 앞에 구분선을 따로 두지 않습니다. 목록이 짧으면 레일의 아래에 서고, 목록이 레일보다 길어 레일이 안에서 스크롤하면 붙박이가 아니라 목록을 따라 스크롤됩니다.

[contract:components.sidebar.offset]: #
`offset`은 위에 놓인 바의 높이(CSS 길이)이고 비우면 0입니다. 값은 CSS 변수 하나로 쓰이고, 레일의 sticky 위치와 서랍의 위쪽과 스크림의 안쪽 가장자리가 모두 이 한 변수를 읽어서 서로 어긋날 수 없습니다.

| prop | 값 | 기본값 |
| --- | --- | --- |
| `label` | 필수. `<nav>`의 이름 | — |
| `open` · `defaultOpen` · `onOpenChange` | 서랍의 열림. 제어와 비제어 모두 | 닫힘 |
| `collapseBelow` | `sm` · `md` · `lg` · `xl` · `never` · `always` | `md` |
| `offset` | 위 바의 높이(CSS 길이) | 없음(0) |
| `width` | Dimension | `lg` |
| `size` | 모든 `Sidebar.Item`의 컨트롤 크기. 레일 안쪽 여백은 `sm` | `sm` |
| `Sidebar.Item` `current` | 현재 쪽. `aria-current="page"`와 고른 모습 | 아님 |
| `Sidebar.Item` `shape` | 항목의 모서리 | `rounded` |
| `Sidebar.Item` `icon` · `badge` | 줄의 앞 그림 · 줄 끝의 표시 | 없음 |
| `Sidebar.Group` `collapsible` | 제목 줄 끝에 접는 아이콘 버튼이 붙음. `title` 필수 | 아님 |
| `Sidebar.Group` `open` · `defaultOpen` · `onOpenChange` | `collapsible`일 때 접힘 상태. 제어와 비제어 모두 | 열림 |
