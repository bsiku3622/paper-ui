import { Badge, Button, Field, Inline, PaperProvider, Stack, Surface, Text, useResolvedTheme, useTheme, type PaperProviderProps, type SurfaceProps } from "@studio-baeks/paper-ui";
import { THEME_PREFERENCES } from "@studio-baeks/paper-ui/tokens";

import { named } from "../jsx";
import { because, defineSpec, enumControl, pick, vocab } from "../schema";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { button: "저장", field: "이름", badge: "초안" },
  en: { button: "Save", field: "Name", badge: "Draft" },
};

const ScopeReadout = () => {
  const resolved = useResolvedTheme();
  return <Text variant="caption">useResolvedTheme(): {resolved}</Text>;
};

export default defineSpec({
  name: "Theme",
  blurb: { ko: "PaperProvider는 테마의 저장과 locale, 컨트롤 모서리(controlShape)를 앱 한 곳에서 정하고, 안쪽에 하나 더 두면 그 하위 트리만 controlShape를 바꿉니다. Surface의 theme은 하위 트리 하나에 테마를 겁니다. useTheme은 사용자의 선택과 적용된 값을 읽고 바꾸고, useResolvedTheme은 가장 가까운 theme이 정한 값을 읽습니다.", en: "PaperProvider sets theme storage, locale and the corner shape of controls (controlShape) in one place for the app, and a second one inside changes controlShape for its subtree only. The theme of a Surface sets the theme on one subtree. useTheme reads and changes the user's choice and the applied value, and useResolvedTheme reads the value set by the nearest theme." },
  controls: [
    enumControl<SurfaceProps, "theme">("theme", vocab("SURFACE_THEMES"), { target: "Surface", initial: "inverse", required: true }),
    enumControl<PaperProviderProps, "controlShape">("controlShape", vocab("CONTROL_SHAPES"), { target: "PaperProvider" }),
  ],
  defaults: {},
  omitted: {
    ...because("a theme-wide value that the Playground's own page already depends on, so changing it here would restyle the site around the sample", "shape", "layout", "typography", "color", "palette", "shadow", "opacity"),
    defaultTheme: "read once when the store is created; the site's own Provider already set it, and a nested one with another value is a dev error",
    storageKey: "read once when the store is created; the site's own Provider already set it, and a nested one with another value is a dev error",
    locale: "the site's language switch is the one place that sets the document's lang and dir; a nested value would change only the messages and formatting of its subtree, and this sample's words are not Paper's own messages",
    messages: "a dictionary of strings, which a select cannot hold",
    children: "the Provider's subtree is the sample itself",
  },
  props: ["PaperProviderProps"],
  parts: {
    ScopeReadout: named(
      `const ScopeReadout = () => {
  const resolved = useResolvedTheme();
  return <Text variant="caption">useResolvedTheme(): {resolved}</Text>;
};`,
      ScopeReadout,
    ),
  },
  useHarness: useTheme,
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    return (
      <PaperProvider controlShape={pick<NonNullable<PaperProviderProps["controlShape"]>>(state, "controlShape")}>
        <Stack gap="md" align="start">
          <Surface theme={pick<NonNullable<SurfaceProps["theme"]>>(state, "theme") ?? "inverse"} border radius="md" padding="md">
            <ScopeReadout />
          </Surface>
          <Inline gap="sm">
            <Button variant="hairline">{w.button}</Button>
            <Field aria-label={w.field} placeholder={w.field} />
            <Badge>{w.badge}</Badge>
          </Inline>
        </Stack>
      </PaperProvider>
    );
  },
  Stage: ({ subject, harness }) => (
    <Stack gap="md" align="start">
      {subject}
      <Text as="output" variant="caption" family="mono">useTheme(): theme={harness.theme}, resolved={harness.resolved}</Text>
      <Inline gap="sm">
        {THEME_PREFERENCES.map((preference) => (
          <Button key={preference} size="sm" variant="hairline" aria-pressed={harness.theme === preference} onClick={() => harness.setTheme(preference)}>{preference}</Button>
        ))}
      </Inline>
    </Stack>
  ),
});
