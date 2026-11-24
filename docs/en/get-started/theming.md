# Theming

Paper UI's theme distinguishes two things. The **choice** is the `light`, `dark` or `system` that the user picked, and the **mode** is the `light` or `dark` actually applied to the screen. If the user chooses `system`, the OS setting (`prefers-color-scheme`) decides the mode.

The canonical source of the mode is one attribute, `<html data-pui-theme>`. The stylesheet and the hooks both read this attribute, and if the attribute is absent they follow the OS setting ([Color](../foundations/color.md#theme-scope)). Three parties write the attribute: the boot script in `<head>`, `PaperProvider`, and an external theme manager.

## Provider and storage

`PaperProvider` stores the choice and writes the chosen mode to `<html>`. It makes no DOM wrapper and imports no stylesheet.

```tsx
<PaperProvider defaultTheme="system" storageKey="pui-theme">…</PaperProvider>
```

| prop | default | meaning |
|---|---|---|
| `defaultTheme` | `system` | The choice before the user picks one. If there is a stored value, that value wins |
| `storageKey` | `pui-theme` | The localStorage key that holds the choice. If `null`, nothing is stored |
| `controlShape` | none | The default corner of every control in the app: sharp · small · rounded · pill. The `shape` given to a control wins ([Shape](../foundations/shape.md#radius)) |
| `locale` | none | The language of the wording Atoms say on their own (a BCP 47 tag). Written to `<html lang>` and `<html dir>` only when given, and only by the outermost Provider ([Theme and language](../primitives/README.md#theme-and-language)) |
| `messages` | none | A `Partial<PaperMessages>` laid over the default wording key by key ([Theme and language](../primitives/README.md#theme-and-language)) |
| `color` · `palette` · `shadow` · `opacity` · source variables | none | Override the colors, palette, shadow, opacity and the `shape` · `layout` · `typography` sources for the whole document. Changing only one region is in [Installation › Overriding sources](install.md#overriding-sources) |

`defaultTheme` and `storageKey` are read when a Provider attaches. While a Provider stays mounted, a changed value is ignored, and one error is logged during development.

The choice is written to localStorage under `storageKey` only when `setTheme` is called. If `storageKey` is `null`, the storage is neither read nor written, and the choice stays only on that page. Even when storage is blocked (private mode and the like), it works the same way without errors.

A document has only one theme store. However many `PaperProvider`s you nest or place side by side, they attach to that one store and see the same choice and the same mode. When the last Provider disappears, the attribute on `<html>` returns to the value it had before the Provider attached. If you swap a Provider for another by `key`, the new Provider's `storageKey` and `defaultTheme` take over. If you place Providers with different settings while the earlier one is still attached, the one that attached first wins, and one error is logged during development.

## Applying it before the first paint

The Provider writes the attribute only after the app has run, so by itself a user of a dark screen briefly sees a light one. Putting the short inline script that `themeBootScript` of `@studio-baeks/paper-ui/theme-boot` makes at the very start of `<head>` removes this gap. It is an entry that imports neither React nor CSS, so build tools and servers load it on its own.

The boot script writes `<html data-pui-theme>` before the app's JavaScript runs. If there is a stored choice, that choice decides; if not, `defaultTheme` does; and for `system` it follows the OS setting. So a stored `light` beats a dark OS.

The options must be the same as the Provider's. Pass the same `storageKey` and `defaultTheme` to both places.

With SSR the boot script is a requirement, not an option. It is what puts `<html data-pui-theme>` on the page from the first paint, so the mode does not flash. The Provider's `color`, `palette` and `shadow` overrides are rules that apply only under a mode that carries that attribute, and the Provider writes them into `<head>` only after it mounts on the client. So even with the boot script, the first frame before hydration shows the stylesheet's values; if overridden colours are needed in the first frame, put the same values in the app's own CSS. The `shape`, `layout` and `typography` sources apply to `:root` whatever the mode, but they are written at the same moment.

In Vite, insert it with `transformIndexHtml`.

```ts
import { defineConfig } from "vite";
import { themeBootScript } from "@studio-baeks/paper-ui/theme-boot";

export default defineConfig({
  plugins: [
    {
      name: "theme-boot",
      transformIndexHtml: () => [{ tag: "script", children: themeBootScript(), injectTo: "head-prepend" }],
    },
  ],
});
```

For SSR, put it in the document's `<head>` as an inline `<script>`. The script adds the attribute to the `<html>` the server drew, so give `<html>` `suppressHydrationWarning`. An app that uses a CSP attaches a nonce or hash to this script.

```tsx
import { themeBootScript } from "@studio-baeks/paper-ui/theme-boot";

export const Document = ({ children }: { children: React.ReactNode }) => (
  <html lang="ko" suppressHydrationWarning>
    <head>
      <script dangerouslySetInnerHTML={{ __html: themeBootScript() }} />
    </head>
    <body>{children}</body>
  </html>
);
```

## External theme managers

Because the attribute is canonical, even if another theme manager only writes `<html data-pui-theme="dark">`, the stylesheet and `useResolvedTheme` follow. The Provider writes its own choice once when it attaches, and after that it reads, without reverting, an attribute written by another party. If the server knows the theme from a cookie, it is most accurate for the server to write that value directly to `<html data-pui-theme>`.

The Provider, however, does not read an attribute the server wrote when it attaches; it writes its own choice over it. A stored choice decides if there is one, and `defaultTheme` otherwise, so for the server's value to win it must also be passed as `defaultTheme`. If the values differ, the attribute becomes `defaultTheme`'s mode the moment the Provider attaches, and a stored choice beats both the server's value and `defaultTheme`.

## Hooks

| hook | Provider | returns |
|---|---|---|
| `useTheme()` | inside only | `theme` (the choice, including `system`) · `resolved` (the mode `<html>` shows) · `setTheme(choice)` |
| `useResolvedTheme()` | anywhere | The mode of the nearest Surface `theme`; if none, the Provider's mode; if none, the `<html>` attribute (if there is no attribute, the OS setting) |

Calling `useTheme` outside a Provider is an error, because the Provider is the owner that changes the choice. `useResolvedTheme` only reads, so it answers the actual mode even without a Provider. Inside a Surface `theme` the two answer differently: `useTheme().resolved` is always the mode of `<html>`, while `useResolvedTheme()` is the mode of the nearest Surface.

Server rendering cannot read `<html>`, so it answers with the Provider's `defaultTheme`, and with `light` if that is `system`. A window without `matchMedia` also answers `light`. It redraws once with the actual mode right after hydration.

## Flipping only part

To keep only one part of the screen in a different mode, use the Surface's `theme`. `light` and `dark` are fixed, and `inverse` is the opposite of the surroundings. The detailed rules are in [Paint](../primitives/paint.md#surface--the-plane).

```tsx
<Surface theme="inverse" padding="lg" radius="md">
  <Text variant="heading">A surface in the opposite theme</Text>
</Surface>
```

## Instant switching

For the frame in which the mode changes, `<html>` carries the `data-pui-theme-swap` attribute, and during that time the transitions of all elements end instantly (Motion's `theme` role). So buttons, inputs and switches do not change later than the page. This holds not only when the Provider writes, but also when the mode of a Surface's `theme` or of a layer opened by Floating changes, when an external theme manager writes the attribute, and when the OS setting the Provider follows changes. The transitions of other libraries on the page also stop for that frame.

On a page without a `PaperProvider`, there are two transitions that cannot be bound. When the OS setting changes, `<html>` has no attribute, so the stylesheet's media query changes the mode immediately, and Chromium and WebKit notify scripts of that change only after they have recomputed styles. And on a page without any component that reads the theme (`useResolvedTheme`, a Surface's `theme`, an open Portal), nobody listens even if the attribute is written from outside. In both cases the surfaces change at once and the controls follow later by their own transition time. To bind these transitions too, place a `PaperProvider`: when there is a Provider, `<html>` always has an attribute, so changing the mode is the Provider's write, and that write binds the transition.

## Applying it before the first paint, per framework

The rules for the boot script are the same as [above](#applying-it-before-the-first-paint); only the place where the script goes into `<head>` differs. In every framework the boot script and `PaperProvider` must receive the same `storageKey` and `defaultTheme`, so it is safer to keep the options in one object that both places read. This site (`workspace/app`) does the same. `src/theme.ts` holds the options the Provider gets, the Vite plugin builds the boot script from the same options, and a unit test checks that the script the plugin inserts equals the script of those options.

Here is one options object handed to the Provider.

```tsx
import { PaperProvider } from "@studio-baeks/paper-ui";
import { THEME_STORAGE_KEY } from "@studio-baeks/paper-ui/theme-boot";

export const THEME = { defaultTheme: "system", storageKey: THEME_STORAGE_KEY } as const;

export const Root = ({ children }: { children: React.ReactNode }) => <PaperProvider {...THEME}>{children}</PaperProvider>;
```

In the Next App Router, the root `layout.tsx` draws the document, so you put the inline script in `<head>` yourself. The script adds the attribute to the `<html>` the server drew, so `suppressHydrationWarning` is needed.

```tsx
import { PaperProvider } from "@studio-baeks/paper-ui";
import { THEME_STORAGE_KEY, themeBootScript } from "@studio-baeks/paper-ui/theme-boot";

const THEME = { defaultTheme: "system", storageKey: THEME_STORAGE_KEY } as const;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript(THEME) }} />
      </head>
      <body>
        <PaperProvider {...THEME}>{children}</PaperProvider>
      </body>
    </html>
  );
}
```

The boot script writes `<html data-pui-theme>` before the app's JavaScript runs, and server rendering cannot read `<html>`, so it draws with `defaultTheme` (`light` if that is `system`). `/theme-boot` imports no React, so a server loads it on its own, and the root entry starts with `"use client"`, so importing `PaperProvider` into `layout.tsx`, a server component, is fine ([Installation](install.md#verification)). If the server knows the user's theme from a cookie, writing `<html data-pui-theme>` directly on the server instead of using the script is the most accurate way ([External theme managers](#external-theme-managers)). Even then, pass the same value as `defaultTheme`, and with SSR the boot script is a requirement ([Applying it before the first paint](#applying-it-before-the-first-paint)).

## Reading the mode in JavaScript

The stylesheet changes colors with the mode, so most screens never need to read it. The places that need the mode in JavaScript are the ones outside CSS: choosing one image of a pair per mode, or passing the mode to a chart library that cannot read CSS variables. Use `useResolvedTheme` there. It answers without a Provider, and inside a Surface `theme` it answers that Surface's mode, so an image inside a flipped panel is chosen correctly too.

```tsx
import { useResolvedTheme } from "@studio-baeks/paper-ui";

export function Logo() {
  const mode = useResolvedTheme();
  return <img src={mode === "dark" ? "/logo-dark.svg" : "/logo-light.svg"} alt="Studio Baeks" width={120} height={32} />;
}
```

In server rendering this value starts as the Provider's `defaultTheme` (`light` if that is `system`) and is drawn once more with the real mode right after hydration ([Hooks](#hooks)). So the first frame of an image or a chart can disagree with the mode, and if that matters, choose the image with a CSS `[data-pui-theme]` selector. `prefers-color-scheme` follows the OS setting, so it can disagree with the mode when the Provider was set directly to `light` or `dark`.

`useTheme` returns both the choice and the mode, so use it for a toggle that also shows the actual mode when the user chose `system`. Outside a Provider it is an error.

```tsx
import { Text, useTheme } from "@studio-baeks/paper-ui";

export function ThemeLabel() {
  const { theme, resolved } = useTheme();
  return <Text variant="caption">{theme === "system" ? `System setting (${resolved})` : theme}</Text>;
}
```

An example that builds a toggle button of your own is in [Installation](install.md#theme-toggle).

## Overriding for your brand

This system has no `primaryColor`. A brand's color is not one value that tints the screen but a change to one step of the palette, and every role that picks that step follows. The way to do it is in the table of [Installation](install.md#first-screen): `palette` changes a step, `color` one role per mode, and `shape` · `layout` · `typography` the sources. `sourceVars`, which changes only the size and spacing of one region, is in [Overriding sources](install.md#overriding-sources). The values are not repeated here.

There are three things not to do.

- Do not override color roles with `sourceVars`. `sourceVars` starts from the `shape` · `layout` · `typography` sources, and the theme scope decides color. Change color with the Provider's `palette` or `color`.
- Do not write the focus ring and shadow colors on `:root` alone. These roles are declared again on every child of a theme scope, so a rule on `:root` does not reach them. The rule that writes on `:root, [data-pui-theme] > *` is in [Installation](install.md#overriding-sources).
- An app that renders on a server also puts the Provider's values in a stylesheet. The Provider writes its values after the page is up, so without the stylesheet the first screen is drawn in the package's default colors and then changes.

Where you write a color value, it has to go through a palette step this system chose. If you paint an arbitrary color next to a component, light and dark, the contrast mode and the forced-colors mode do not know that color, and it goes wrong in one of them.

## What this system does on purpose

These are things that make you want to fix them at first sight but were decided on purpose. Read the reason before you change a value.

| What you see | Why | Details |
|---|---|---|
| Dark lines are one step quieter than light lines | Dark `border.base` · `strong` · `hover` are neutral 875 · 800 · 700. They were lowered one step because the lines showed too much in dark and made the screen busy. A user who needs clearer lines gets 600 · 500 · 400 under `prefers-contrast: more`, and then the border is 3:1 or more on every surface | [Semantic roles](../foundations/color.md#semantic-roles) · [Contrast mode](../foundations/color.md#contrast-mode) |
| The dark first surface has neither a border nor a shadow ring | The dark ground is already almost black, so a shadow has no room to fall, and the dark `resting` draws nothing. The first surface (`raised`) stands by being lighter than the ground (`canvas`) alone, and when a surface of the ground's color needs an edge, you give it a `border` | [Elevation](../foundations/layout.md#elevation--position-stacking-and-shadow-are-one-unit) |
| Dark is not pure black | The dark ground is neutral 950 and the first surface is 925. They are the darker steps of the same neutral palette as light (hue 286°, low chroma), so the two modes share one hue. The difference in lightness between steps separates the surfaces | [Palette](../foundations/color.md#palette--source) |
| Light `ink.tertiary` is 3.1:1 on a white surface | It is a documented exception, receding on purpose for text you can pass by without reading (placeholders, group names in a list, a caption's addendum). Under `prefers-contrast: more` it rises to neutral 700 and passes 4.5:1, and in dark it is always 4.5:1 or more. So it is not used for text that you need in order to know what to do, like a label or a value | [Contrast contract](../foundations/color.md#contrast-contract) · [States](../atoms/states.md#contrast--forced-colors--prefers-contrast--target) |
| Controls do not grow on touch screens | Control heights are xs 32 · sm 36 · md 40 · lg 44 · xl 48, and nothing grows for a coarse pointer, because overlapping hit areas in a dense list send a tap to the wrong place. The size of a row-wide pressable area is the app's decision | [Target](../foundations/shape.md#target) |

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| A user of a dark screen briefly sees a light one on the first paint | The boot script is missing, or it is not at the very start of `<head>`. The Provider writes the attribute only after the app has run | Put `themeBootScript()` at the very start of `<head>`. The boot script writes `<html data-pui-theme>` before the app's JavaScript runs ([Applying it before the first paint](#applying-it-before-the-first-paint)) |
| You added the boot script, but a reload still starts in a different mode | The `storageKey` or `defaultTheme` of the script and the Provider differ. If the script reads another key, it does not see the choice the user saved | Pass the same options to both places. Keep the options in one object that both read ([per framework](#applying-it-before-the-first-paint-per-framework)) |
| The chosen theme disappears on the next visit | The choice is stored under `storageKey` only when `setTheme` is called. If `storageKey` is `null`, the storage is neither read nor written. Even when storage is blocked (private mode and the like) it works the same way without errors, so no error does not mean it was stored | Check that `storageKey` is not `null` and that you change the theme with `setTheme`. In an environment where storage is blocked, the choice staying only on that page is the contract ([Provider and storage](#provider-and-storage)) |
| You placed two `PaperProvider`s, and one side's settings do not take effect, with one error in development | A document has only one theme store, so if Providers with different settings exist, the one that set first wins | Make the Providers' `defaultTheme` and `storageKey` the same, or keep only one ([Provider and storage](#provider-and-storage)) |
| Server rendering draws `light`, and hydration then switches to a dark screen | The server cannot read `<html>`, so it answers with `defaultTheme`, and with `light` if that is `system`. The real mode is drawn once more right after hydration | Add the boot script and give `<html>` `suppressHydrationWarning`. If the server knows the theme from a cookie, it writes `<html data-pui-theme>` directly ([Hooks](#hooks)) |
| Calling `useTheme` throws an error | `useTheme` can only be called inside the Provider, the owner that changes the choice | If you only read, use `useResolvedTheme`. It answers the actual mode even without a Provider ([Hooks](#hooks)) |
