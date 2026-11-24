# Theming

[contract:foundations.theme.choice-and-mode]: #
paper-ui의 테마는 두 가지를 구분합니다. **선택**은 사용자가 고른 `light` · `dark` · `system`이고, **모드**는 화면에 실제로 적용된 `light` 또는 `dark`입니다. `system`을 고르면 OS 설정(`prefers-color-scheme`)이 모드를 정합니다.

[contract:foundations.theme.root-attribute]: #
모드의 정본은 `<html data-pui-theme>` 속성 하나입니다. 스타일시트도 hook도 이 속성을 읽고, 속성이 없으면 OS 설정을 따릅니다([Color](../foundations/color.md#테마-스코프)). 속성을 쓰는 쪽은 셋입니다 — `<head>`의 부팅 스크립트, `PaperProvider`, 그리고 외부 테마 관리자.

## Provider와 저장

[contract:foundations.theme.provider]: #
`PaperProvider`는 선택을 저장하고, 고른 모드를 `<html>`에 씁니다. DOM wrapper를 만들지 않고, 스타일시트도 import하지 않습니다.

```tsx
<PaperProvider defaultTheme="system" storageKey="pui-theme">…</PaperProvider>
```

[contract:foundations.theme.provider-options]: #

| prop | 기본값 | 뜻 |
|---|---|---|
| `defaultTheme` | `system` | 사용자가 고르기 전의 선택. 저장된 값이 있으면 그 값이 이깁니다 |
| `storageKey` | `pui-theme` | 선택을 담는 localStorage 키. `null`이면 저장하지 않습니다 |
| `controlShape` | 없음 | 앱 전체 컨트롤의 기본 모서리. sharp · small · rounded · pill이고, 컨트롤에 준 `shape`가 이깁니다([Shape](../foundations/shape.md#radius)) |
| `locale` | 없음 | Atom이 스스로 말하는 문구의 언어(BCP 47 태그). 줄 때만, 그리고 가장 바깥 Provider만 `<html lang>`과 `<html dir>`에 씁니다([테마와 언어](../primitives/README.md#테마와-언어)) |
| `messages` | 없음 | Atom의 기본 문구를 키 단위로 덮어쓰는 `Partial<PaperMessages>`([테마와 언어](../primitives/README.md#테마와-언어)) |
| `color` · `palette` · `shadow` · `opacity` · 원본 변수 | 없음 | 문서 전체의 색·팔레트·그림자·불투명도와 `shape` · `layout` · `typography` 원본을 덮어씁니다. 한 영역만 바꾸는 길은 [설치 › 원본 덮어쓰기](install.md#원본-덮어쓰기)에 있습니다 |

`defaultTheme`와 `storageKey`는 Provider가 붙을 때 읽습니다. Provider가 마운트돼 있는 동안 바꾼 값은 무시되고, 개발 중에 오류가 한 번 남습니다.

[contract:foundations.theme.storage]: #
선택은 `setTheme`가 부를 때만 `storageKey`로 localStorage에 쓰입니다. `storageKey`가 `null`이면 저장소를 읽지도 쓰지도 않고, 선택은 그 페이지에만 남습니다. 저장소가 막혀 있어도(사생활 보호 모드 등) 오류 없이 같은 방식으로 동작합니다.

[contract:foundations.theme.one-store]: #
문서 하나에는 테마 저장소가 하나뿐입니다. `PaperProvider`는 중첩하거나 나란히 몇 개를 놓아도 그 저장소 하나에 붙어 같은 선택과 같은 모드를 봅니다. 마지막 Provider가 사라지면 `<html>`의 속성은 Provider가 붙기 전의 값으로 돌아갑니다. Provider를 `key`로 바꿔 끼우면 새 Provider의 `storageKey`와 `defaultTheme`이 이어받습니다. 이전 Provider가 붙어 있는 동안 설정이 서로 다른 Provider를 두면 먼저 붙은 쪽이 이기고, 개발 중에 오류가 한 번 남습니다.

## 첫 화면 전에 적용하기

Provider는 앱이 실행된 뒤에야 속성을 쓰므로, 그것만으로는 어두운 화면을 쓰는 사용자가 밝은 화면을 잠깐 봅니다. `@studio-baeks/paper-ui/theme-boot`의 `themeBootScript`가 만드는 짧은 인라인 스크립트를 `<head>` 맨 앞에 두면 이 간격이 없어집니다. React도 CSS도 import하지 않는 entry라 빌드 도구와 서버가 단독으로 불러옵니다.

[contract:foundations.theme.boot-before-paint]: #
부팅 스크립트는 앱의 JavaScript가 돌기 전에 `<html data-pui-theme>`를 씁니다. 저장된 선택이 있으면 그 선택이, 없으면 `defaultTheme`이 정하고, `system`이면 OS 설정을 따릅니다. 그래서 저장된 `light`는 어두운 OS보다 이깁니다.

옵션은 Provider와 같아야 합니다. 같은 `storageKey`와 `defaultTheme`을 두 곳에 넘기세요.

[contract:foundations.theme.boot-required-for-overrides]: #
SSR에서는 부팅 스크립트가 선택이 아니라 요건입니다. 부팅 스크립트가 있어야 첫 화면부터 `<html data-pui-theme>`가 있어 모드가 어긋나는 깜빡임이 없습니다. Provider의 `color` · `palette` · `shadow` 덮어쓰기는 그 속성이 있는 모드에만 걸리는 규칙이고, 규칙은 Provider가 클라이언트에서 마운트된 뒤에야 `<head>`에 써지므로 부팅 스크립트가 있어도 하이드레이션 전의 첫 프레임은 스타일시트의 값입니다. 덮어쓴 색이 첫 프레임에 필요하면 같은 값을 앱의 CSS에도 둡니다. `shape` · `layout` · `typography` 원본은 모드와 상관없이 `:root`에 걸리지만 같은 시점에 쓰입니다.

Vite는 `transformIndexHtml`로 넣습니다.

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

SSR은 문서의 `<head>`에 인라인 `<script>`로 넣습니다. 스크립트가 서버가 그린 `<html>`에 속성을 더하므로 `<html>`에는 `suppressHydrationWarning`을 줍니다. CSP를 쓰는 앱은 이 스크립트에 nonce나 hash를 붙입니다.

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

## 외부 테마 관리자

[contract:foundations.theme.external-writer]: #
속성이 정본이라 다른 테마 관리자가 `<html data-pui-theme="dark">`를 쓰기만 해도 스타일시트와 `useResolvedTheme`이 따라갑니다. Provider는 붙을 때 자기 선택을 한 번 쓰고, 그 뒤에 다른 쪽이 쓴 속성은 되돌리지 않고 읽습니다. 서버가 쿠키로 아는 테마가 있다면 그 값을 서버가 `<html data-pui-theme>`에 직접 쓰는 편이 가장 정확합니다.

[contract:foundations.theme.server-write]: #
다만 Provider는 붙을 때 서버가 써 둔 속성을 읽지 않고 자기 선택으로 다시 씁니다. 저장된 선택이 있으면 그 선택이, 없으면 `defaultTheme`이 정하므로, 서버가 쓴 값이 이기려면 같은 값을 `defaultTheme`으로도 넘겨야 합니다. 값이 다르면 속성은 Provider가 붙는 순간 `defaultTheme`의 모드로 바뀌고, 저장된 선택이 있으면 서버의 값과 `defaultTheme`을 모두 이깁니다.

## hook

| hook | Provider | 돌려주는 것 |
|---|---|---|
| `useTheme()` | 안에서만 | `theme`(선택, `system` 포함) · `resolved`(`<html>`이 보이는 모드) · `setTheme(선택)` |
| `useResolvedTheme()` | 어디서나 | 가장 가까운 Surface `theme`의 모드, 없으면 Provider의 모드, 없으면 `<html>` 속성(속성이 없으면 OS 설정) |

[contract:foundations.theme.hooks]: #
`useTheme`을 Provider 밖에서 부르면 오류입니다. 선택을 바꾸는 주인이 Provider이기 때문입니다. `useResolvedTheme`은 읽기만 하므로 Provider 없이도 실제 모드를 답합니다. Surface의 `theme` 안에서는 둘의 답이 갈립니다. `useTheme().resolved`는 늘 `<html>`의 모드이고, `useResolvedTheme()`은 가장 가까운 Surface의 모드입니다.

[contract:foundations.theme.server-render]: #
서버 렌더는 `<html>`을 읽지 못해 Provider의 `defaultTheme`로 답하고, `system`이면 `light`로 답합니다. `matchMedia`가 없는 창도 `light`로 답합니다. 하이드레이션 직후 실제 모드로 한 번 다시 그립니다.

## 일부만 뒤집기

화면의 한 부분만 다른 모드로 두려면 Surface의 `theme`을 씁니다. `light` · `dark`는 고정이고 `inverse`는 주변의 반대입니다. 자세한 규칙은 [Paint](../primitives/paint.md#surface--면)에 있습니다.

```tsx
<Surface theme="inverse" padding="lg" radius="md">
  <Text variant="heading">반대 테마의 면</Text>
</Surface>
```

## 전환은 즉시

[contract:foundations.theme.swap-instant]: #
모드가 바뀌는 프레임 동안 `<html>`이 `data-pui-theme-swap` 속성을 달고, 그동안 모든 요소의 transition은 즉시 끝납니다(Motion의 `theme` 역할). 그래서 버튼·입력·스위치가 페이지보다 늦게 따라 바뀌지 않습니다. Provider가 쓸 때뿐 아니라 Surface의 `theme`이나 Floating이 여는 층의 모드가 바뀔 때도 같고, 외부 테마 관리자가 속성을 쓸 때와 Provider가 따라가는 OS 설정이 바뀔 때도 같습니다. 페이지에 있는 다른 라이브러리의 transition도 그 프레임에는 멈춥니다.

[contract:foundations.theme.swap-limit]: #
`PaperProvider`가 없는 페이지에는 묶지 못하는 전환이 둘 있습니다. OS 설정이 바뀌면 `<html>`에 속성이 없으므로 스타일시트의 미디어 쿼리가 모드를 곧바로 바꾸고, Chromium과 WebKit은 그 변화를 스타일을 다시 계산한 뒤에야 스크립트에 알립니다. 그리고 테마를 읽는 컴포넌트(`useResolvedTheme`, Surface의 `theme`, 열린 Portal)도 없는 페이지에서는 밖에서 속성을 써도 듣는 쪽이 없습니다. 두 경우 모두 면은 곧바로 바뀌고 컨트롤은 자기 transition만큼 늦게 따라옵니다. 이 전환까지 묶으려면 `PaperProvider`를 둡니다 — Provider가 있으면 `<html>`에 늘 속성이 있어 모드를 바꾸는 것은 Provider의 쓰기이고, 그 쓰기가 전환을 묶습니다.

## 프레임워크마다 첫 화면 전에 적용하기

부팅 스크립트의 규칙은 [위](#첫-화면-전에-적용하기)와 같고, 달라지는 것은 스크립트를 `<head>`에 넣는 자리뿐입니다. 어느 프레임워크에서든 부팅 스크립트와 `PaperProvider`가 같은 `storageKey`와 `defaultTheme`을 받아야 하므로, 옵션을 한 객체에 두고 두 곳이 함께 읽게 하는 편이 안전합니다. 이 사이트(`workspace/app`)도 그렇게 합니다. `src/theme.ts`가 Provider에 줄 옵션을 쥐고, Vite 플러그인이 같은 옵션으로 부팅 스크립트를 만들며, 단위 테스트가 플러그인이 넣는 스크립트가 그 옵션의 스크립트와 같은지 확인합니다.

다음은 옵션 객체 하나를 Provider에 건네는 모습입니다.

```tsx
import { PaperProvider } from "@studio-baeks/paper-ui";
import { THEME_STORAGE_KEY } from "@studio-baeks/paper-ui/theme-boot";

export const THEME = { defaultTheme: "system", storageKey: THEME_STORAGE_KEY } as const;

export const Root = ({ children }: { children: React.ReactNode }) => <PaperProvider {...THEME}>{children}</PaperProvider>;
```

Next의 App Router에서는 루트 `layout.tsx`가 문서를 그리므로 `<head>`에 인라인 스크립트를 직접 둡니다. 서버가 그린 `<html>`에 스크립트가 속성을 더하므로 `suppressHydrationWarning`이 필요합니다.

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

부팅 스크립트는 앱의 JavaScript보다 먼저 `<html data-pui-theme>`를 쓰고, 서버 렌더는 `<html>`을 읽지 못해 `defaultTheme`으로 그립니다(`system`이면 `light`). `/theme-boot`는 React를 import하지 않아 서버가 단독으로 불러올 수 있고, 루트 entry는 `"use client"`로 시작하므로 서버 컴포넌트인 `layout.tsx`에서 `PaperProvider`를 import해도 됩니다([Installation](install.md#검증)). 서버가 쿠키로 사용자의 테마를 알고 있다면 스크립트 대신 서버가 `<html data-pui-theme>`에 값을 직접 쓰는 길이 가장 정확합니다([외부 테마 관리자](#외부-테마-관리자)). 그때도 같은 값을 `defaultTheme`으로 넘겨야 하고, SSR에서 부팅 스크립트는 요건입니다([첫 화면 전에 적용하기](#첫-화면-전에-적용하기)).

## JS에서 모드 읽기

색은 CSS가 모드를 따라 바꾸므로 대부분의 화면은 모드를 읽을 필요가 없습니다. 모드를 JavaScript로 알아야 하는 자리는 CSS 밖에 있는 것들입니다. 모드마다 다른 이미지 한 쌍을 고르거나, CSS 변수를 읽지 못하는 차트 라이브러리에 모드를 넘기는 경우가 그렇습니다. 이때는 `useResolvedTheme`을 씁니다. Provider가 없어도 답하고, Surface의 `theme` 안에서는 그 Surface의 모드를 답하므로 뒤집어 놓은 판 안의 이미지도 맞게 고릅니다.

```tsx
import { useResolvedTheme } from "@studio-baeks/paper-ui";

export function Logo() {
  const mode = useResolvedTheme();
  return <img src={mode === "dark" ? "/logo-dark.svg" : "/logo-light.svg"} alt="Studio Baeks" width={120} height={32} />;
}
```

서버 렌더에서는 이 값이 Provider의 `defaultTheme`(`system`이면 `light`)로 시작해 하이드레이션 직후 실제 모드로 한 번 다시 그려집니다([hook](#hook)). 그래서 이미지나 차트의 첫 프레임이 모드와 어긋날 수 있고, 어긋남이 문제가 되면 CSS의 `[data-pui-theme]` 선택자로 이미지를 고릅니다. `prefers-color-scheme`은 OS 설정을 따르므로, Provider에서 `light`나 `dark`를 직접 골랐을 때의 모드와 다를 수 있습니다.

`useTheme`은 선택과 모드를 둘 다 돌려주므로, `system`을 골랐을 때 실제 모드를 함께 보여 주는 토글에 씁니다. Provider 밖에서는 오류입니다.

```tsx
import { Text, useTheme } from "@studio-baeks/paper-ui";

export function ThemeLabel() {
  const { theme, resolved } = useTheme();
  return <Text variant="caption">{theme === "system" ? `시스템 설정(${resolved})` : theme}</Text>;
}
```

토글 버튼을 직접 만드는 예제는 [Installation](install.md#테마-토글)에 있습니다.

## 브랜드 덮어쓰기

이 시스템에는 `primaryColor`가 없습니다. 브랜드의 색은 화면을 물들이는 한 값이 아니라 팔레트의 단계 하나를 바꾸는 일이고, 그 단계를 고른 역할이 모두 따라옵니다. 방법은 [Installation](install.md#첫-화면)의 표에 있습니다 — `palette`는 단계를, `color`는 모드별 역할 하나를, `shape` · `layout` · `typography`는 원본을 바꿉니다. 영역 하나의 크기와 간격만 바꾸는 `sourceVars`는 [원본 덮어쓰기](install.md#원본-덮어쓰기)에 있습니다. 여기서 값을 다시 적지 않습니다.

하지 말아야 할 것은 세 가지입니다.

- 색 역할을 `sourceVars`로 덮지 않습니다. `sourceVars`는 `shape` · `layout` · `typography` 원본에서 시작하고, 색은 테마 스코프가 정합니다. 색은 Provider의 `palette`나 `color`로 바꿉니다.
- 포커스 링과 그림자 색은 `:root`에만 쓰지 않습니다. 이 역할은 테마 스코프의 자식마다 다시 선언되므로 `:root`의 규칙은 닿지 않습니다. `:root, [data-pui-theme] > *`에 쓰는 규칙이 [Installation](install.md#원본-덮어쓰기)에 있습니다.
- 서버에서 그리는 앱은 Provider의 값을 스타일시트에도 둡니다. Provider는 페이지가 뜬 뒤에 값을 쓰므로, 스타일시트에 없으면 첫 화면이 패키지 기본 색으로 그려졌다가 바뀝니다.

색 값을 적는 자리에서는 이 시스템이 고른 팔레트 단계를 거쳐 가야 합니다. 컴포넌트 옆에 임의의 색을 칠하면 라이트와 다크, 대비 모드, 강제 색상 모드가 그 색을 알지 못해 한쪽에서 어긋납니다.

## 이 시스템이 일부러 이렇게 한 것

아래는 처음 보면 고치고 싶어지지만 일부러 그렇게 정한 것들입니다. 값을 바꾸기 전에 이유를 먼저 읽어 주세요.

| 보이는 것 | 이유 | 자세히 |
|---|---|---|
| 다크의 선이 라이트보다 한 단계 옅습니다 | 다크의 `border.base` · `strong` · `hover`는 neutral 875 · 800 · 700입니다. 다크에서는 선이 너무 많이 보여 화면이 어수선하다는 판단으로 한 단계 낮춘 값입니다. 더 또렷한 선이 필요한 사용자는 `prefers-contrast: more`에서 600 · 500 · 400을 얻고, 그때 경계는 모든 면 위에서 3:1 이상입니다 | [의미 역할](../foundations/color.md#의미-역할) · [대비 모드](../foundations/color.md#대비-모드) |
| 다크의 첫 면에 테두리도 그림자 고리도 없습니다 | 다크 바탕은 이미 거의 검정이라 그림자가 떨어질 자리가 없어서, 다크의 `resting`은 아무것도 그리지 않습니다. 첫 면(`raised`)은 바탕(`canvas`)보다 밝은 것만으로 서고, 바탕과 같은 색의 면에 가장자리가 필요하면 `border`를 줍니다 | [Elevation](../foundations/layout.md#elevation--위치와-쌓임과-그림자는-한-단위다) |
| 다크가 순검정이 아닙니다 | 다크의 바탕은 neutral 950, 첫 면은 925입니다. 라이트와 같은 neutral 팔레트(hue 286°, 낮은 chroma)의 어두운 쪽 단계라서 두 모드가 같은 색조를 나눠 씁니다. 단계 사이의 밝기 차이가 면을 가릅니다 | [Palette](../foundations/color.md#palette--원본) |
| 라이트의 `ink.tertiary`가 흰 면에서 3.1:1입니다 | 읽지 않고 지나가도 화면을 쓰는 데 지장이 없는 글자(placeholder, 목록의 그룹 이름, 캡션의 덧붙임)만 일부러 물러나게 한 문서화된 예외입니다. `prefers-contrast: more`에서는 neutral 700으로 올라 4.5:1을 넘고, 다크는 늘 4.5:1 이상입니다. 그래서 라벨이나 값처럼 없으면 무엇을 해야 할지 모르게 되는 글자에는 쓰지 않습니다 | [대비 계약](../foundations/color.md#대비-계약) · [States](../atoms/states.md#대비--forced-colors--prefers-contrast--target) |
| 터치 화면에서도 컨트롤이 커지지 않습니다 | 컨트롤 높이는 xs 32 · sm 36 · md 40 · lg 44 · xl 48이고 coarse pointer에서 더 키우지 않습니다. 촘촘한 목록에서 hit area가 겹치면 탭이 엉뚱한 곳으로 가기 때문입니다. 행 단위로 누르는 자리의 크기는 앱이 정합니다 | [Target](../foundations/shape.md#target) |

## 문제 해결

| 증상 | 원인 | 고치는 법 |
|---|---|---|
| 어두운 화면을 쓰는 사용자가 첫 화면에서 잠깐 밝은 화면을 봅니다 | 부팅 스크립트가 없거나 `<head>` 맨 앞이 아닙니다. Provider는 앱이 실행된 뒤에야 속성을 씁니다 | `themeBootScript()`를 `<head>` 맨 앞에 둡니다. 부팅 스크립트는 앱의 JavaScript가 돌기 전에 `<html data-pui-theme>`를 씁니다([첫 화면 전에 적용하기](#첫-화면-전에-적용하기)) |
| 부팅 스크립트를 넣었는데도 새로고침하면 다른 모드로 시작합니다 | 스크립트와 Provider의 `storageKey`나 `defaultTheme`이 다릅니다. 스크립트가 다른 키를 읽으면 사용자가 저장한 선택을 보지 못합니다 | 두 곳에 같은 옵션을 넘깁니다. 옵션을 한 객체에 두고 함께 읽게 합니다([프레임워크마다](#프레임워크마다-첫-화면-전에-적용하기)) |
| 고른 테마가 다음 방문에 사라집니다 | 선택은 `setTheme`가 불릴 때만 `storageKey`로 저장됩니다. `storageKey`가 `null`이면 저장소를 읽지도 쓰지도 않습니다. 저장소가 막힌 환경(사생활 보호 모드 등)에서도 오류 없이 같은 방식으로 동작하므로, 오류가 나지 않는다고 저장된 것은 아닙니다 | `storageKey`가 `null`이 아닌지, `setTheme`로 바꾸고 있는지 확인합니다. 저장소가 막힌 환경에서는 선택이 그 페이지에만 남는 것이 계약입니다([Provider와 저장](#provider와-저장)) |
| `PaperProvider`를 둘 두었더니 한쪽 설정이 먹지 않고 개발 중에 오류가 한 번 납니다 | 문서 하나에는 테마 저장소가 하나뿐이어서, 설정이 서로 다른 Provider가 있으면 먼저 설정한 쪽이 이깁니다 | Provider의 `defaultTheme` · `storageKey`를 같게 맞추거나 하나만 둡니다([Provider와 저장](#provider와-저장)) |
| 서버 렌더가 `light`로 그린 뒤 하이드레이션에서 어두운 화면으로 바뀝니다 | 서버는 `<html>`을 읽지 못해 `defaultTheme`로 답하고 `system`이면 `light`로 답합니다. 실제 모드는 하이드레이션 직후 한 번 다시 그려집니다 | 부팅 스크립트를 두고 `<html>`에 `suppressHydrationWarning`을 줍니다. 서버가 쿠키로 테마를 안다면 서버가 `<html data-pui-theme>`를 직접 씁니다([hook](#hook)) |
| `useTheme` 호출에서 오류가 납니다 | `useTheme`은 선택을 바꾸는 주인인 Provider 안에서만 부를 수 있습니다 | 읽기만 한다면 `useResolvedTheme`을 씁니다. Provider 없이도 실제 모드를 답합니다([hook](#hook)) |
