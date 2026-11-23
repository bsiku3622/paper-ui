# Notice

A Notice is an inline message on a soft face. It is made of a tone icon, text and one action at the end, and it replaces the hand-built alert, callout and banner. It only lays out and wires, and has no look of its own: its face and text colour are drawn by the soft colouring of `Paint`.

## When to use it

- To tag a state with one word, use [Badge](../atoms/README.md). A Notice is a sentence.
- To block the user until a decision, use [Dialog](../components/dialog.md). A Notice does not stop the flow.
- An error on one input is the `error` of `FormField`. A Notice speaks for a whole screen or panel.
- Telling the user something happened and then taking it back is the job of Toast; a Notice stays in place.

## Props

| prop | values | default |
| --- | --- | --- |
| `tone` | `neutral` · `info` · `success` · `warning` · `error` (`NOTICE_TONES`) | `neutral` |
| `title` | A short line (strong) above the text | none |
| `icon` | The icon in front. Omit it for the tone's glyph, `false` for none, a node to replace it | the tone's glyph (none for neutral) |
| `action` | The end slot, usually `<Button size="xs" variant="ghost" shape="rounded">` | none |
| `live` | `auto` · `off`: `off` removes the role | `auto` |
| `toneLabel` | The tone word spoken aloud. Not used for neutral | `noticeInfo` and the like of the language catalog |
| `children` | The text | none |
| `className` · `data-testid` | To the visible box (the root) | none |

`role` is not a prop. It is left out of the type, so the role rule cannot be bypassed.

```tsx
import { Button, Notice } from "@studio-baeks/paper-ui";

export function Archive({ retry }: { retry: () => void }) {
  return (
    <Notice
      tone="warning"
      title="Sync has stopped"
      action={<Button size="xs" variant="ghost" shape="rounded" onClick={retry}>Try again</Button>}
    >
      The remote copy changed while it was being read, so the two sides disagree about the order of entries.
    </Notice>
  );
}
```

## Look

The tone is the `Paint` accent and the variant is `soft`. Neutral is `muted` on a `sunken` face with no accent. There is no shadow and no visible line. The corners are `md`, the inner padding is `md` and the gap between the icon and the text is `sm`. A transparent line goes around it, which forced colours draw in a system colour, so a boundary stays. Text contrast is at least 4.5:1 for all five tones in light and in dark.

The `icon` has three states. Omitted, it is the tone's glyph (different for info, success, warning and error; none for neutral); `false` is no icon; a node replaces it (give it wrapped in `Icon`). The icon cell is one body line tall, so on a notice of two lines or more the icon stays on the first line. `title` is a strong line above the text and `action` sits in the end slot.

Ref and native attributes (`id`, `lang`, `aria-*` and so on) go to the root `div`, and `className` and `data-testid` go to the same root. The root is both the visible box and the element that carries the meaning.

## Accessibility

| tone | role |
| --- | --- |
| `error` | `alert` |
| `info` · `success` · `warning` | `status` |
| `neutral` | none |
| any tone with `live="off"` | none |

The tone decides the role and no `aria-live` is added, so the two are never present together.

A Notice that is not neutral puts the tone word (`toneLabel`, by default `noticeInfo`, `noticeSuccess`, `noticeWarning` or `noticeError` of the language catalog) before the text as visually hidden text, so that it is read aloud. That keeps colour from being the only carrier of meaning, and the icon is hidden from assistive technology.

A status region inserted dynamically is announced on insertion by most readers. A region the server rendered from the start is not, so an app that needs a guaranteed announcement also calls `announce()`. The `action` is an ordinary control in the tab order, and there is no close button.

## Not included

There is no close button, no auto-hide (that is Toast's job), no filled `solid` look, no `Alert` name, no illustration slot and no `role` prop.
