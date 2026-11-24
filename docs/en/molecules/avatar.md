# Avatar

An Avatar is the mark of a person or an entity. It holds a picture or the initials of a name in a square of the control ladder, and the `Avatar.Group` that lays them side by side folds the overflow into one chip. It only lays out and wires, and has no look of its own: the face and text colour are drawn by `Paint`, and the square by the same control size as an `IconButton`.

## When to use it

- To tag a state with one word, use [Badge](../atoms/README.md). An Avatar says who.
- Next to a printed name, give it `decorative` so the name is not read twice. Without the name beside it, the Avatar speaks it.

## Props

| prop | values | default |
| --- | --- | --- |
| `name` | The source of the initials and of the accessible name (required) | |
| `src` | The address of a picture. Without it, or if it fails to load, the initials | none |
| `size` | `xs` · `sm` · `md` · `lg` · `xl` (`CONTROL_SIZES`) | `md`. In a group, the group's `size` |
| `shape` | `sharp` · `small` · `rounded` · `pill` (`CONTROL_SHAPES`) | `pill`, or the app's control shape if there is one |
| `accent` | One of `ACCENTS`. Given, it is that accent's `soft` face | none (neutral) |
| `decorative` | Hides it from assistive technology when the name is printed beside it | `false` |
| `className` · `data-testid` | To the visible box (the root) | none |

The props of `Avatar.Group`:

| prop | values | default |
| --- | --- | --- |
| `max` | The number of Avatars shown. The rest become one chip | `4` |
| `size` | The size handed to the Avatars inside. An Avatar with its own `size` wins | `md` |
| `shape` | The shape handed to the Avatars and the chip. An Avatar with its own `shape` wins | the app's control shape, else `pill` |
| `label` | The name of the group. Given, the group is `role="group"` | none |
| `moreLabel` | The wording that replaces the chip's name. `{count}` is filled with the overflow | `avatarMore` of the language catalog |
| `children` | The Avatars | |
| `className` · `data-testid` | To the root `div` | none |

```tsx
import { Avatar } from "@studio-baeks/paper-ui";

export function Reviewers() {
  return (
    <Avatar.Group label="Reviewers" max={3} size="sm">
      <Avatar name="Ada Lovelace" />
      <Avatar name="Grace Hopper" />
      <Avatar name="Alan Turing" accent="info" />
      <Avatar name="Mary Jackson" />
      <Avatar name="Katherine Johnson" />
    </Avatar.Group>
  );
}
```

## Initials

The initials are taken from `name` by code point. With two or more words, the first letters of the first and the last word, upper-cased; with one word, its first letter. So a Korean name gives its first syllable. Any run of spaces counts as one, and an empty name has no initials. `Intl.Segmenter` is not used (Firefox 121, the floor, lacks it).

| `name` | initials |
| --- | --- |
| `Ada Lovelace` | `AL` |
| `ada king lovelace` | `AL` |
| `Cher` | `C` |
| `백재원` | `백` |
| `김 민수` | `김민` |

## Image

With `src`, an `img` with `alt=""` fills the box in place of the initials (`object-fit: cover`) and is clipped to the box's corners. If it fails to load, the picture goes and the initials come back; a new `src` is tried again. An empty `src` is the same as none. The picture is no part of the name, so `alt` is always empty and the box speaks the name.

## Look

The default is neutral: `muted` on a `sunken` face. Given an `accent`, it is that accent's `soft`. There is no `accent="auto"` that picks a colour from the name, because that would paint a person in the colour of an error or a warning. There is no shadow and no visible line. A transparent line goes around it, which forced colours draw in a system colour, so a boundary stays. The contrast of the initials is at least 4.5:1 in light and in dark for the neutral, for every accent and for the overflow chip.

The box is a square the same height and width as an `IconButton` of the same `size`, and `shape` is `pill` by default. The initials' font is `label` at `xs` and `sm`, `caption` at `md`, and `body` at `lg` and `xl`.

## Group

`Avatar.Group` does not overlap: it lays them side by side with an `xs` gap and wraps to a new line when there is not room (overlap needs a ring in the ground's colour, and that is a colour decision). It shows the first `max` Avatars and, when there are more, a neutral chip shaped like an Avatar reads `+N`. The chip is a `role="img"` named `N more` (`외 N명` in Korean). When everyone fits there is no chip. `size` and `shape` are handed to the Avatars inside and to the chip. Only elements placed directly as children are counted, so a Fragment counts as one. Ref and native attributes go to the root `div`, and `className` and `data-testid` go to the same root.

## Accessibility

The ref and native attributes of an Avatar (`id`, `lang`, `aria-*` and so on) go to the root `span`, and `className` and `data-testid` go to the same root. The root is both the visible box and the element that carries the meaning. An empty `name` is hidden like `decorative`, so it never becomes an unnamed image.

A standalone Avatar is a `role="img"` whose `aria-label` is `name`. The initials or the picture are not read separately. With `decorative` it gets `aria-hidden` and has no role and no name; use it when the name is printed beside it. Each Avatar in a group keeps its own name, the chip is named by `avatarMore` of the `messages` (or `moreLabel`), and the group is a `role="group"` only when given a `label`. Nothing is reached by keyboard: an Avatar is not a control.

## Not included

A colour hashed from the name, a presence ring, overlapping, an upload or edit screen, and a look for a company or an object are not included.
