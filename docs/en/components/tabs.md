# Tabs

Tabs is a row of tabs and the panels under it. Choosing one tab on the row shows the panel of the same name. It is a real `tablist`, which is what separates it from [SegmentControl](../atoms/README.md) (a radio group): a value that changes a view is a SegmentControl, a tab that changes one block of content below is Tabs. It has no scrolling row, no closable or draggable tabs, no vertical tabs and no router integration.

| part | what it does | main props |
| --- | --- | --- |
| `Tabs` | The root that holds the selected value | value · defaultValue · onValueChange · variant · size · activation |
| `Tabs.List` | The row of tabs. `role="tablist"` | `aria-label` or `aria-labelledby` required |
| `Tabs.Tab` | One tab. `role="tab"` | value · disabled · icon · count |
| `Tabs.Panel` | The panel of one tab. `role="tabpanel"` | value |

| prop | value | default |
| --- | --- | --- |
| `value` · `defaultValue` · `onValueChange` | The `value` of the selected tab. Controlled and uncontrolled | uncontrolled, no tab chosen |
| `variant` | `underline` · `pill` | `underline` |
| `size` | `xs` · `sm` · `md` · `lg` · `xl` (the control size) | `md` |
| `activation` | `automatic` · `manual` | `automatic` |

```tsx
import { Icon, Tabs, Text } from "@studio-baeks/paper-ui";

export function Project() {
  return (
    <Tabs defaultValue="overview">
      <Tabs.List aria-label="Project">
        <Tabs.Tab value="overview" icon={<Icon><path d="M4 11 12 4l8 7v9H4z" /></Icon>}>Overview</Tabs.Tab>
        <Tabs.Tab value="files" count={12}>Files</Tabs.Tab>
        <Tabs.Tab value="history" disabled>History</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="overview"><Text>A summary of the project.</Text></Tabs.Panel>
      <Tabs.Panel value="files"><Text>The list of files.</Text></Tabs.Panel>
      <Tabs.Panel value="history"><Text>The change history.</Text></Tabs.Panel>
    </Tabs>
  );
}
```

## Roles

`Tabs.List` is a `role="tablist"` that takes a name; without one the types refuse it. A tab is a `role="tab"` and only the selected one has `aria-selected="true"`. The row is one Tab stop: only the selected tab has `tabindex="0"` and the rest have `-1` (when none is selected, the `value` matches no tab, or the selected tab is `disabled`, the first enabled tab takes it instead). A panel is a `role="tabpanel"` with `tabindex="0"`, so Tab from the row goes into the selected panel. `ref` and native attributes go to the `<div>` of `Tabs`, the `<div>` of `Tabs.List`, the `<button>` of `Tabs.Tab` and the `<div>` of `Tabs.Panel`, and `className` and `data-testid` go to that part's visible box. With no tab selected no panel shows, so give `defaultValue` or `value`. With automatic activation and no selection, the first Tab into the row focuses the first tab, which selects itself as focus arrives.

## Pairing

Tabs and panels are joined by one prefix that `Tabs` makes with `useId`, and the `value`. A tab points at its panel with `aria-controls`, a panel at its tab with `aria-labelledby`, and a panel that is not selected is `hidden`, so it leaves the accessibility tree and the tab order but stays in the DOM. Two `Tabs` on one screen can use the same `value` without their ids meeting. A `value` with spaces or Korean letters is encoded so the id stays usable. `id` cannot be overridden, because that would break the pairing.

## Keyboard

Inside the row, Left and Right move focus to the previous and next tab, Home to the first and End to the last. Under `dir="rtl"` the arrows are mirrored. A `disabled` tab is skipped: it takes neither focus nor selection. The row stops at its ends and does not loop. The arrow handling is [RovingFocus](../primitives/focus.md)'s.

## Selecting

With `activation="automatic"` (the default) a tab is selected the moment focus reaches it and `onValueChange` is called, arrows included. With `manual` the arrows only move focus and Enter, Space or a press selects, for tabs whose panel is costly to open. Either way, pressing the tab already selected does not unselect it. Give `value` and the app holds it; the part only asks for a change through `onValueChange`.

## Look

`variant="underline"` (the default) uses the same classes as the `underline` of [SegmentControl](../atoms/README.md): the row takes the whole width it stands in (the `pill` row is only as wide as its tabs), with one `border.base` line under it, and an `ink.primary` rule (`stroke.emphasis`) that slides under the selected tab. `variant="pill"` uses the same classes as SegmentControl's `outline`: the white frame of an input split by `border.base` dividers, in which only the selected tab wears the `control.chosen` face with `ink.primary` text (there is no leading check). The current tab is never a black fill in either. There is no `track` look: the chip that slides over a groove belongs to the SegmentControl that floats alone. `size` is the control size and the height is that of the same size of SegmentControl. A panel starts an `md` gap below the row. `icon` sits before the text and `count` after it as a small Badge.
