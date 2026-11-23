# SettingRow

A SettingRow puts one decision on one line. The name (and description) stands at the start and the control that makes the decision at the end, and `SettingRow.List` stacks rows with lines. It replaces the hand-built settings row and the name-plus-control row of a property panel. It only lays out and wires, and has no look of its own: the line is the base line of `lineRule` and the text is `Text`.

## When to use it

- For an entry, use [FormField](../primitives/field.md). FormField puts the name above and has a description and an error slot. A SettingRow is a decision, so the name stands at the start and there is no error slot.
- Both use the same id wiring. The label's `htmlFor`, the control's `id`, the description's `aria-describedby`, `disabled` and `required` are tied as in FormField, so the accessibility grammar does not split in two.
- For a message rather than a decision, use [Notice](notice.md).

## Props

| prop | values | default |
| --- | --- | --- |
| `label` | The name (required) | |
| `description` | A line under the name. It becomes the control's `aria-describedby` | none |
| `orientation` | `horizontal` · `vertical` (`ORIENTATIONS`) | `horizontal` |
| `id` | The id of the control. Generated when omitted | generated |
| `disabled` · `required` | They go to the control | `false` |
| `children` | One control: `Switch`, `Checkbox`, `Select`, `Field`, `Slider` and so on (required) | |
| `className` · `data-testid` | To the visible box (the root) | none |

`error` and `invalid` are not props; they are left out of the type. `SettingRow.List` is a `ul` and takes `className`, `data-testid` and native attributes.

```tsx
import { Select, SettingRow, Slider, Switch } from "@studio-baeks/paper-ui";

export function Preferences() {
  return (
    <SettingRow.List>
      <SettingRow label="Sync" description="Keeps the copies on every device equal.">
        <Switch defaultChecked />
      </SettingRow>
      <SettingRow label="Theme">
        <Select defaultValue="system">
          <Select.Option value="system">System</Select.Option>
          <Select.Option value="light">Light</Select.Option>
          <Select.Option value="dark">Dark</Select.Option>
        </Select>
      </SettingRow>
      <SettingRow label="Volume">
        <Slider min={0} max={10} defaultValue={4} />
      </SettingRow>
    </SettingRow.List>
  );
}
```

## Layout

`horizontal` gives the name block the room that is left at the start and puts the control at the end. When the row is too narrow for the name block's minimum width (`Dimension` `md`) and the control on one line, the control drops beneath the name so the row does not overflow. `vertical` puts the control under the name block and suits a narrow column such as a property panel. In both, the markup order is the name and then the control.

## Lists

`SettingRow.List` is a `ul`, a row inside it is a `li`, and a row outside it is a `div`. One base line is drawn between rows and none below the last.

## Targets

`ref` and native attributes (`lang`, `aria-*` and the like) go to the root element, and `className` and `data-testid` go to the same root, which is the visible box. `id` is not the root's: it is the control's id.

## Accessibility

The name is a `label` element (`htmlFor`) and becomes the control's accessible name. The control receives `id`, an `aria-describedby` that points at the description, `disabled` and `required` from the same context as FormField. The controls that read it are `Switch`, `Checkbox`, `Radio`, `Select`, `Field`, `Textarea` and `Slider`. `SegmentControl` is a group that does not read this context, so inside a row it takes its own `aria-label`.

The name is a native label, so pressing it flips a `Switch` or `Checkbox`. Each control is one Tab stop and the row itself takes no focus.

There is no error slot. `error` and `invalid` are not props and the control gets no `aria-invalid`. To validate an entry, use [FormField](../primitives/field.md).

## Not included

An error slot, nested groups inside a row, a group heading and drag handles are not included.
