# 앱 골격

이 페이지는 위의 바, 옆의 Sidebar, 가운데의 내용으로 이루어진 앱 화면의 골격을 짭니다. 세 영역의 치수가 어느 토큰에서 오는지, 바의 높이를 어디서 한 번만 정하는지, 좁은 화면에서 무엇이 바뀌는지를 다룹니다. 이 사이트의 문서 화면도 같은 골격이고, 사이트의 조각은 앱 자신의 stylesheet를 쓰므로 여기서는 패키지의 부품과 `tokens`만으로 짭니다.

## 세 영역

```text
+---------------------------------------------------------+
| top bar     height BAR | sticky | one line below         |
+------------+--------------------------------------------+
| Sidebar    | main                                       |
| (rail)     |   PageHeader                               |
| offset=BAR |   Panel > Table                            |
|            |   gap xl, padding lg                       |
+------------+--------------------------------------------+
```

| 자리 | 값 | 출처 |
| --- | --- | --- |
| 바의 높이 | 컨트롤 `sm`(36)에 위아래 여백을 더한 값 하나 | `tokens.shape.control.height` · `tokens.shape.inset` |
| 바와 내용의 가장자리 | `lg`(16), 곧 `layout.gutter`와 같은 길이 | [Layout](../foundations/layout.md) |
| 내용의 최대 폭 | `container.content`(72rem) | `maxWidth="container.content"` |
| 구역 사이 | `xl` | `Stack`의 `gap` |
| 레일이 서랍이 되는 폭 | `layout.breakpoint.md` | `Sidebar`의 `collapseBelow` |

바의 높이는 코드에서 한 번만 적고 `Sidebar`의 `offset`에 그대로 건넵니다. `offset`은 레일의 sticky 위치, 서랍의 위쪽, 스크림의 안쪽 가장자리가 모두 읽는 변수 하나라서, 바 높이와 같은 값을 주면 셋이 어긋나지 않습니다([Components](../components/README.md#sidebar)).

## 전체 코드

바, Sidebar, 머리, 탭, 표가 들어 있는 화면입니다. 줄마다의 이유는 아래 절이 짚습니다.

```tsx
import { useState } from "react";
import { Box, Button, Grid, Icon, IconButton, Inline, PageHeader, Panel, Sidebar, Stack, Surface, Table, Tabs, Text, Toolbar } from "@studio-baeks/paper-ui";
import { tokens } from "@studio-baeks/paper-ui/tokens";

const BAR = `calc(${tokens.shape.control.height.sm} + ${tokens.shape.inset.md} + ${tokens.shape.inset.md})`;
const NAV_ID = "app-nav";
const NAV = [
  { href: "/", label: "Overview" },
  { href: "/jobs", label: "Jobs" },
  { href: "/files", label: "Files" },
];

export function AppShell({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Surface as="header" fill="canvas" border="bottom" elevation="sticky" top="none" height={BAR} paddingX="lg">
        <Inline gap="md" height="full">
          <IconButton variant="ghost" shape="rounded" aria-label="Menu" aria-expanded={open} aria-controls={NAV_ID} onClick={() => setOpen(!open)}>
            <Icon><path d="M4 6h16M4 12h16M4 18h16" /></Icon>
          </IconButton>
          <Text as="span" variant="label">Printer console</Text>
        </Inline>
      </Surface>
      <Grid columns={{ base: 1, md: "auto minmax(0, 1fr)" }} align="start">
        <Sidebar id={NAV_ID} label="Main" open={open} onOpenChange={setOpen} offset={BAR}>
          <Sidebar.Group title="Printer">
            {NAV.map((item) => (
              <Sidebar.Item key={item.href} as="a" href={item.href} current={item.href === pathname}>{item.label}</Sidebar.Item>
            ))}
          </Sidebar.Group>
        </Sidebar>
        <Box as="main" id="main" tabIndex={-1} width="full" maxWidth="container.content" padding="lg">
          <Stack gap="xl">
            <PageHeader
              title="Jobs"
              description="Everything the printer has run."
              actions={<Button shape="rounded">New job</Button>}
            />
            <Tabs defaultValue="recent">
              <Tabs.List aria-label="Job lists">
                <Tabs.Tab value="recent">Recent</Tabs.Tab>
                <Tabs.Tab value="scheduled" count={2}>Scheduled</Tabs.Tab>
              </Tabs.List>
              <Tabs.Panel value="recent">
                <Panel
                  title="Recent jobs"
                  flush
                  actions={
                    <Toolbar aria-label="Table tools" size="xs">
                      <Toolbar.Button>Export</Toolbar.Button>
                      <Toolbar.Button>Columns</Toolbar.Button>
                    </Toolbar>
                  }
                >
                  <Table aria-label="Recent jobs">
                    <Table.Head>
                      <Table.Row>
                        <Table.Header>File</Table.Header>
                        <Table.Header numeric>Time</Table.Header>
                      </Table.Row>
                    </Table.Head>
                    <Table.Body>
                      <Table.Row>
                        <Table.Cell>benchy.gcode</Table.Cell>
                        <Table.Cell numeric>1h 42m</Table.Cell>
                      </Table.Row>
                    </Table.Body>
                  </Table>
                </Panel>
              </Tabs.Panel>
              <Tabs.Panel value="scheduled"><Text>Nothing scheduled.</Text></Tabs.Panel>
            </Tabs>
          </Stack>
        </Box>
      </Grid>
    </>
  );
}
```

## 위의 바

바는 `Surface as="header"`입니다. `elevation="sticky"`가 position과 z를 함께 정하고, `top="none"`은 sticky 면이 멈추는 자리를 가장자리로 둡니다. sticky tier는 그림자가 없어서 내용과 나누는 것은 아래 선(`border="bottom"`)입니다. 그림자는 바탕 위의 첫 면과 떠 있는 것만 갖는 원칙이라([철학](../get-started/philosophy.md)) 바에는 두르지 않습니다. 같은 이유로 팝오버 · 대화상자 같은 떠 있는 층만 위 tier(`overlay` · `modal`)와 그림자를 가집니다([Layout의 elevation](../foundations/layout.md#elevation--위치와-쌓임과-그림자는-한-단위다)).

메뉴 버튼은 서랍의 열기 버튼이고 앱의 것입니다. `aria-expanded`와 `aria-controls`를 직접 잇고, `Sidebar`는 같은 `id`를 받습니다. 서랍이 열려 있는 동안의 Escape · 스크림 누르기 · 항목 누르기로 닫기, 포커스 가두기와 돌려주기, 페이지 스크롤 잠금은 Sidebar의 계약이라 이 페이지는 다시 적지 않습니다([Sidebar의 계약](../components/README.md#sidebar)). 넓은 화면에서는 서랍이 아니라 레일이라 이 버튼이 할 일이 없습니다. 감추는 일은 패키지에 없고, 앱의 stylesheet가 `tokens.layout.breakpoint.md` 값으로 쓴 미디어 쿼리로 합니다(이 사이트의 `SiteHeader`가 그렇게 합니다).

## Sidebar

`Sidebar`는 `label`로 이름을 받는 `<nav>`입니다. `collapseBelow`의 기본이 `md`라서 위 코드는 따로 주지 않았고, 틀 안의 미리보기처럼 늘 서랍이어야 하면 `"always"`를 줍니다. 현재 항목에는 `current`를 주어 `aria-current="page"`를 달며, 현재 항목은 한 번에 하나입니다. 항목은 모두 `ghost`이고 현재 항목만 고른 모습(`framed`)이므로 검은 면은 어디에도 없습니다.

링크는 `as`로 받습니다. 위 코드는 `as="a"`이고, 라우터를 쓰는 앱은 `<Sidebar.Item as={RouterLink} to="/jobs">`처럼 라우터의 Link를 건넵니다. 줄이 길어지면 `Sidebar.Group`에 `collapsible`을 주어 접히게 하고(제목이 필요합니다), 화면 아래에 고정할 항목은 `Sidebar.Footer`에 둡니다.

## 계정과 알림

바 안에 계정을 보일 때는 [Avatar](../molecules/avatar.md)를 이름 옆에 놓습니다. 이름이 곁에 적혀 있으면 `decorative`를 주어 같은 이름을 두 번 읽히지 않게 합니다. 이름이 곁에 없고 Avatar만 서면 Avatar가 `role="img"`로 자기 이름을 말합니다. 멤버 목록처럼 여럿을 늘어놓을 때는 `Avatar.Group`이 `max`개만 보이고 나머지를 "외 N명" 칩 하나로 줄이며, `label`을 주면 그룹에 이름이 생깁니다.

방금 일어난 일을 알렸다 거두는 알림은 [Toast](../components/toast.md)입니다. `<Toast>`를 앱 위쪽에 한 번만 두고, 그 안 어디서든 `useToast()`가 돌려주는 함수를 부릅니다. 아래 코드는 위 `AppShell`과 별개로, 앱의 뿌리에서 Toast가 무엇을 감싸는지를 보입니다.

```tsx
import { Avatar, Button, Inline, Text, Toast, useToast } from "@studio-baeks/paper-ui";

function Account({ name }: { name: string }) {
  return (
    <Inline gap="sm">
      <Avatar name={name} size="sm" decorative />
      <Text as="span" variant="label">{name}</Text>
    </Inline>
  );
}

function Publish({ publish, undo }: { publish: () => void; undo: () => void }) {
  const toast = useToast();
  return (
    <Button
      variant="hairline"
      shape="rounded"
      onClick={() => {
        publish();
        toast("Published", { tone: "success", action: { label: "Undo", onSelect: undo } });
      }}
    >
      Publish
    </Button>
  );
}

export function Root({ name, publish, undo }: { name: string; publish: () => void; undo: () => void }) {
  return (
    <Toast placement="bottom-end">
      <Account name={name} />
      <Publish publish={publish} undo={undo} />
    </Toast>
  );
}
```

알림 줄은 문서 맨 끝에 서므로 Tab 순서에서 마지막이고, 행동이 있는 알림은 기본으로 저절로 사라지지 않습니다. 그래서 알림으로만 할 수 있는 일을 만들지 않습니다. 위 코드의 되돌리기도 앱의 다른 길에 있어야 합니다. 알림은 뜨는 순간 `announce()`로 한 번 읽히므로 같은 말을 `announce`로 또 부르지 않습니다. 줄은 창에 붙어 있어서 `bottom-end`는 Sidebar 레일이 서는 시작쪽 가장자리와 겹치지 않고, 폭이 좁아 가운데 알림(`bottom`)이 레일에 닿는 화면에서는 `bottom-end`를 씁니다([Toast의 쌓이는 순서](../components/toast.md#쌓이는-순서)).

## 내용

내용은 `Box as="main"`입니다. 위 코드의 `id="main"`과 `tabIndex={-1}`은 "본문으로 건너뛰기" 링크가 포커스를 줄 자리입니다. 폭은 `maxWidth="container.content"`로 막고, 가장자리는 `padding="lg"`로 바와 맞춥니다. 레일 옆에 놓인 내용은 레일에 붙어서 시작하는 것이 보통이라 가운데로 모으지 않습니다. 레일이 없는 페이지(글 읽기 화면, 랜딩)에서는 같은 `maxWidth`를 가운데로 모으는 일을 앱의 stylesheet가 합니다.

`Grid`의 `columns={{ base: 1, md: "auto minmax(0, 1fr)" }}`는 `md` 이상에서만 두 칸을 만듭니다. Sidebar가 레일이 되는 폭과 같은 breakpoint라서 서랍일 때 빈 칸이 남지 않습니다. `align="start"`는 레일이 칸을 가득 채우지 않아야 sticky가 움직이기 때문입니다.

구역 사이는 `Stack`의 `gap="xl"`입니다. 간격은 모두 `layout.gap`의 단계 이름에서 고르므로 숫자를 손으로 쓰는 자리가 없습니다.

## 화면의 머리, 탭, 표

화면 맨 위는 [PageHeader](../molecules/page-header.md)입니다. 제목은 `h1`이 기본이고, 화면의 주 행동은 `actions`에 하나만 둡니다. 구역을 나누는 머리는 `level="section"`입니다. 머리 아래의 보기를 바꾸는 줄은 [Tabs](../components/tabs.md)입니다. 탭이 같은 `value`의 패널과 이어지고, 현재 탭은 검은 면이 아니라 막대와 `ink.primary` 글자입니다. 탭 줄이 아니라 한 화면의 값(예를 들어 보기 방식)을 바꾸는 것이면 SegmentControl입니다.

표는 `Panel`의 `flush` 몸통에 놓습니다. 표의 선은 패널 가장자리까지 가고, 첫 칸과 마지막 칸의 글자는 제목 줄의 글자와 같은 선에 섭니다. 표에 `inset`을 따로 주지 않는 것이 맞고, 같은 정렬을 `flush` 없이 얻으려면 표에 `inset="lg"`를 줍니다([Panel](../components/panel.md), [Table](../components/table.md)). 패널 안에는 면을 한 겹 더 두르지 않습니다. 면 안의 면과 컨트롤은 그림자 없이 붙어 있는 것이 원칙입니다.

패널 제목 줄 끝의 도구 줄은 [Toolbar](../components/toolbar.md)입니다. 버튼이 여럿이어도 Tab 정지는 하나이고 방향키로 움직입니다. 이름(`aria-label`)이 필수이며, 줄 안의 버튼은 기본이 `ghost` · `rounded`입니다.

## 좁은 화면

`md`보다 좁아지면 레일은 서랍이 되고, Grid는 한 칸으로 줄고, PageHeader의 행동은 왼쪽 덩어리 아래로 내려옵니다. 표가 상자보다 넓어지면 상자 안에서 옆으로 스크롤하고 그때만 키보드가 닿는 탭 정지가 됩니다. 열을 줄여야 하면 머리와 칸에 `hideBelow`를 주는 방법이 있고, 이는 [데이터 표](data-tables.md#좁은-화면)에서 다룹니다. 세로 탭 · 라우터 연동처럼 패키지가 갖지 않은 것은 앱이 만듭니다.

## 점검

- 바의 높이를 한 값으로 적고 `Sidebar`의 `offset`에 같은 값을 주었는가
- 바는 아래 선으로 나누고 그림자를 두르지 않았는가
- 열기 버튼에 `aria-expanded` · `aria-controls`를 이었고, 앱의 stylesheet가 넓은 화면에서 감추는가
- 현재 항목에 `current`가 하나뿐인가
- `Grid`의 단계(`md`)와 Sidebar의 `collapseBelow`가 같은 breakpoint인가
- 표는 `flush` 패널에 놓았고, 면 안에 면을 겹치지 않았는가
- 화면의 solid 버튼은 하나인가
- `Toast`를 앱 위쪽에 한 번만 두었고, 알림으로만 할 수 있는 일이 없는가
