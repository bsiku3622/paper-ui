# App layout

This page builds the frame of an app screen made of a top bar, a Sidebar beside it and the content in the middle. It covers which token each of the three areas takes its measures from, where the bar's height is set once, and what changes on a narrow screen. This site's docs screen has the same frame, but the site's parts use the app's own stylesheet, so here we build it from the package's parts and `tokens` alone.

## Three areas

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

| Place | Value | Source |
| --- | --- | --- |
| Height of the bar | One value: the control `sm` (36) plus padding above and below | `tokens.shape.control.height` · `tokens.shape.inset` |
| Edge of the bar and the content | `lg` (16), the same length as `layout.gutter` | [Layout](../foundations/layout.md) |
| Largest width of the content | `container.content` (72rem) | `maxWidth="container.content"` |
| Between sections | `xl` | `gap` of `Stack` |
| Width where the rail becomes a drawer | `layout.breakpoint.md` | `collapseBelow` of `Sidebar` |

Write the bar's height once in code and hand it as it is to the `offset` of `Sidebar`. `offset` is one variable that the rail's sticky position, the top of the drawer and the inner edge of the scrim all read, so giving it the same value as the bar's height keeps the three from drifting apart ([Components](../components/README.md#sidebar)).

## The full code

A screen with a bar, a Sidebar, a header, tabs and a table. The sections below explain it line by line.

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

## The top bar

The bar is a `Surface as="header"`. `elevation="sticky"` sets position and z together, and `top="none"` leaves the place where a sticky face stops at the edge. The sticky tier has no shadow, so what divides the bar from the content is the line below it (`border="bottom"`). Shadow belongs only to the first surface on the ground and to things that float ([philosophy](../get-started/philosophy.md)), so the bar does not wear one. For the same reason only floating layers such as popovers and dialogs take the higher tiers (`overlay`, `modal`) and a shadow ([Layout's elevation](../foundations/layout.md#elevation--position-stacking-and-shadow-are-one-unit)).

The menu button is the drawer's opening button and it belongs to the app. It connects `aria-expanded` and `aria-controls` itself, and `Sidebar` takes the same `id`. Closing with Escape, a press on the scrim or a press on an item while the drawer is open, trapping and returning focus, and the page scroll lock are Sidebar's contracts, so this page does not restate them ([Sidebar's contracts](../components/README.md#sidebar)). On a wide screen it is a rail, not a drawer, so this button has nothing to do. Hiding it is not in the package; the app's stylesheet does it with a media query written with the value of `tokens.layout.breakpoint.md` (this site's `SiteHeader` does so).

## Sidebar

`Sidebar` is a `<nav>` named by `label`. The default of `collapseBelow` is `md`, so the code above does not set it, and if it must always be a drawer, as in a preview inside a frame, give `"always"`. Give the current item `current` to set `aria-current="page"`, and there is one current item at a time. Every item is `ghost` and only the current one has the chosen look (`framed`), so there is no black fill anywhere.

A link is taken through `as`. The code above uses `as="a"`, and an app with a router hands in the router's Link, as in `<Sidebar.Item as={RouterLink} to="/jobs">`. When the list grows long, give `Sidebar.Group` `collapsible` so it folds (it needs a title), and put items fixed to the bottom of the screen in `Sidebar.Footer`.

## Account and notifications

To show the account in the bar, put an [Avatar](../molecules/avatar.md) beside the name. When the name is written beside it, give `decorative` so the same name is not read twice. When there is no name beside it and the Avatar stands alone, the Avatar speaks its own name as `role="img"`. To lay out several, as in a member list, `Avatar.Group` shows only `max` of them and folds the rest into one "N more" chip, and `label` gives the group a name.

A notification that tells what just happened and then goes away is [Toast](../components/toast.md). Put `<Toast>` once near the top of the app and call the function that `useToast()` returns from anywhere inside. The code below stands apart from the `AppShell` above and shows what Toast wraps at the root of an app.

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

The stack stands at the very end of the document, so it is last in the Tab order, and a toast with an action does not leave on its own by default. For that reason, do not build anything that can be done only through a toast. The undo above has to exist on another path in the app as well. A toast is read once with `announce()` as it appears, so do not call `announce` for the same words again. The stack is attached to the window, so `bottom-end` does not overlap the start-side edge where the Sidebar rail stands, and on a narrow screen where a centered toast (`bottom`) would touch the rail, use `bottom-end` ([Toast's stacking order](../components/toast.md#stacking-order)).

## The content

The content is a `Box as="main"`. The `id="main"` and `tabIndex={-1}` in the code above are where a "skip to content" link puts focus. The width is capped with `maxWidth="container.content"`, and the edge is matched to the bar with `padding="lg"`. Content beside a rail usually starts flush against the rail, so it is not centered. On a page with no rail (a reading screen, a landing page) the app's stylesheet centers the same `maxWidth`.

`columns={{ base: 1, md: "auto minmax(0, 1fr)" }}` of `Grid` makes two columns only from `md` up. It is the same breakpoint where the Sidebar becomes a rail, so no empty column is left while it is a drawer. `align="start"` is there because the rail must not fill the column for the sticky position to move.

Between sections is `gap="xl"` of `Stack`. Every gap is chosen from the step names of `layout.gap`, so there is no place where you write a number by hand.

## The header, tabs and table

The top of a screen is [PageHeader](../molecules/page-header.md). Its title is an `h1` by default, and you put only one main action of the screen in `actions`. A head that divides sections is `level="section"`. The row below the head that changes the view is [Tabs](../components/tabs.md). The tab joins the panel of the same `value`, and the current tab is not a black fill but a bar and `ink.primary` text. If what you change is not a row of tabs but a value of the screen (a view mode, for example), use SegmentControl.

Put the table in the `flush` body of a `Panel`. The table's lines run to the panel's edge, and the text of the first and last cells stands on the same line as the title bar's text. Giving the table no separate `inset` is right here, and to get the same alignment without `flush`, give the table `inset="lg"` ([Panel](../components/panel.md), [Table](../components/table.md)). Do not wrap another face inside the panel. A face inside a face and controls stay flat, with no shadow, as a principle.

The tool row at the end of the panel's title bar is [Toolbar](../components/toolbar.md). Even with many buttons it is one Tab stop, moved with the arrow keys. It needs a name (`aria-label`), and the buttons in the row are `ghost` · `rounded` by default.

## Narrow screens

Below `md` the rail becomes a drawer, the Grid shrinks to one column, and PageHeader's actions drop below the left block. When a table gets wider than its box it scrolls sideways inside the box and becomes a keyboard-reachable Tab stop only then. To drop a column, give both the header and the cells `hideBelow`, which is covered in [Data tables](data-tables.md#narrow-screens). What the package does not have, such as vertical tabs and router integration, the app builds.

## Checklist

- The bar's height written as one value and the same value given to `Sidebar`'s `offset`
- The bar divided by a line below it, with no shadow on it
- `aria-expanded` and `aria-controls` connected to the open button, and the app's stylesheet hiding the button on wide screens
- Only one `current` item
- Grid's step (`md`) and Sidebar's `collapseBelow` at the same breakpoint
- The table in a `flush` panel, with no face wrapped inside a face
- One solid button on the screen
- `Toast` placed once near the top of the app, with nothing that can be done only through a toast
