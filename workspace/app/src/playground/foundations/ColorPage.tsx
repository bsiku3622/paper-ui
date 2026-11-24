import { Badge, Button, Inline, Stack, Surface, Text, useResolvedTheme } from "@studio-baeks/paper-ui";
import { ACCENTS, ACCENT_TONES, VARIANTS, type ColorMode } from "@studio-baeks/paper-ui/tokens";
import { ACCENT_PALETTE, ACCENT_PALETTES, ACCENT_STEPS, PALETTE_TOKENS, VARIANT_RECIPE } from "@paper-ui/inspect/color";

import { pick as inLocale, useSiteLocale, useWords, type Bilingual, type SiteLocale } from "../../site/locale";
import { ScrollRegion, useScrollLabel } from "../../site/ScrollRegion";
import { SectionHeading } from "../../site/SectionHeading";
import { GROUPS, ROLE_NOTES, formatPalettePath, hexAt, roleAnchor, rolesOf, selectionAt } from "./color-roles";
import { Chip, StepGrid, Swatch } from "./kit";
import type { ChipRole } from "./kit.css";
import * as s from "./color-page.css";

const COLUMN_TOKEN: Bilingual = { ko: "토큰과 설명", en: "Token and description" };
const COLUMN_VALUE: Record<ColorMode, Bilingual> = {
  light: { ko: "라이트 값", en: "Light value" },
  dark: { ko: "다크 값", en: "Dark value" },
};

const useThemeValues = (): { mode: ColorMode; label: string } => {
  const mode = useResolvedTheme() === "dark" ? "dark" : "light";
  return { mode, label: useWords(COLUMN_VALUE[mode]) };
};

const ColorValue = ({ path, mode, compact = false }: { path: ChipRole; mode: ColorMode; compact?: boolean }) => {
  const paletteToken = formatPalettePath(selectionAt(mode, path));
  const hex = hexAt(mode, path);
  return (
    <Surface as={Stack} className={compact ? `${s.value} ${s.valueCompact}` : s.value} fill="canvas" gap="sm" border radius="md" padding="sm" title={`${paletteToken} · ${hex}`}>
      <Chip path={path} />
      <div className={s.meta}>
        <Text as="span" variant="caption" family="mono" ink="primary">{paletteToken}</Text>
        <Text as="span" variant="caption" family="mono" ink="tertiary">{hex}</Text>
      </div>
    </Surface>
  );
};

const TokenPill = ({ token }: { token: string }) => (
  <Surface as="code" className={s.token} fill="sunken" radius="sm" paddingX="sm" paddingY="xs"><Text as="span" variant="caption" family="mono">{token}</Text></Surface>
);

const ColorGroup = ({ title, description, branches }: (typeof GROUPS)[number]) => {
  const { mode, label } = useThemeValues();
  const { locale } = useSiteLocale();
  return (
    <Stack as="section" className={s.section} gap="md">
      <SectionHeading title={title} description={inLocale(description, locale)} />
      <Inline className={s.columns} align="center" gap="md"><Text variant="label">{inLocale(COLUMN_TOKEN, locale)}</Text><Text variant="label">{label}</Text></Inline>
      <Stack gap="sm">
        {rolesOf(branches).map((role) => <div className={s.row} key={role} id={roleAnchor(role)}>
          <Stack className={s.copy} gap="sm">
            <TokenPill token={role} />
            <Text variant="body" ink="secondary">{inLocale(ROLE_NOTES[role], locale)}</Text>
          </Stack>
          <ColorValue path={role} mode={mode} />
        </div>)}
      </Stack>
    </Stack>
  );
};

const ACCENT_NOTE: Bilingual = {
  ko: "의미 이름 다섯이 같은 다섯 tone을 공유합니다. solid는 채운 면과 상태 점, wash는 solid 위 글자, ink는 지면 위 색 글자, soft는 옅은 면, subtle은 muted 글자입니다.",
  en: "The five semantic names share the same five tones. solid is a filled face and a status dot, wash is text on a solid, ink is coloured text on the ground, soft is a pale face, and subtle is muted text.",
};

const ACCENT_SCROLL: Bilingual = { ko: "Accent tone 표", en: "Accent tones" };
const PALETTE_SCROLL: Bilingual = { ko: "팔레트 표", en: "Palette matrix" };
const VARIANT_SCROLL: Bilingual = { ko: "Accent × variant 표", en: "Accent × variant matrix" };

const AccentGroup = () => {
  const { mode } = useThemeValues();
  const note = useWords(ACCENT_NOTE);
  const scrollLabel = useScrollLabel(ACCENT_SCROLL);
  return (
    <Stack as="section" className={s.section} gap="md">
      <SectionHeading title="Accent" description={note} />
      <ScrollRegion className={s.toneScroll} label={scrollLabel}>
        <div className={s.toneColumns}><Text variant="label">Accent</Text>{ACCENT_TONES.map((tone) => <Text key={tone} variant="label">{tone}</Text>)}</div>
        {ACCENTS.map((accent) => (
          <div className={s.toneRow} key={accent}>
            <Stack className={s.copy} gap="sm">
              <TokenPill token={`accent.${accent}`} />
              <Text variant="body" ink="secondary">{ACCENT_PALETTE[accent]}</Text>
            </Stack>
            {ACCENT_TONES.map((tone) => <ColorValue key={tone} path={`accent.${accent}.${tone}`} mode={mode} compact />)}
          </div>
        ))}
      </ScrollRegion>
    </Stack>
  );
};

const PALETTE_NOTE: Bilingual = {
  ko: "테마와 무관한 원본 ramp 하나입니다. light와 dark의 의미 역할이 모두 여기서 단계를 고릅니다.",
  en: "One source ramp, independent of the theme. The semantic roles of both light and dark pick their steps from it.",
};

const PaletteMatrix = () => {
  const note = useWords(PALETTE_NOTE);
  const scrollLabel = useScrollLabel(PALETTE_SCROLL);
  const isDark = useResolvedTheme() === "dark";
  const steps = isDark ? [...ACCENT_STEPS].reverse() : ACCENT_STEPS;
  const rows = [
    { name: "Neutral", values: steps.map((step) => PALETTE_TOKENS.neutral[step]) },
    ...[...ACCENT_PALETTES].reverse().map((palette) => ({ name: palette[0]!.toUpperCase() + palette.slice(1), values: steps.map((step) => PALETTE_TOKENS.accent[palette][step]) })),
  ];
  return (
    <Stack gap="md">
      <Inline align="baseline" justify="between" wrap><SectionHeading title="Palette" description={note} /><Text variant="caption" family="mono" ink="tertiary">{isDark ? "950 → 50" : "50 → 950"}</Text></Inline>
      <Surface fill="raised" border radius="lg" padding="md">
        <ScrollRegion className={s.paletteScroll} label={scrollLabel}>
          <StepGrid steps={steps.length} data-testid="palette-matrix">
            <span className={s.headCell} />{steps.map((step) => <Text key={step} className={s.headCell} variant="caption" family="mono" ink="tertiary">{step}</Text>)}
            {rows.flatMap((row) => [
              <Text key={`${row.name}-label`} className={s.rowLabel} variant="caption">{row.name}</Text>,
              ...row.values.map((color, index) => <Swatch key={`${row.name}-${steps[index]}`} color={color} label={`${row.name} ${steps[index]}`} />),
            ])}
          </StepGrid>
        </ScrollRegion>
      </Surface>
    </Stack>
  );
};

const RECIPE_CAPTION: Bilingual<(face: string, ink: string, hover: string) => string> = {
  ko: (face, ink, hover) => `면 ${face === "none" ? "없음" : face} · 글자 ${ink} · hover ${hover}`,
  en: (face, ink, hover) => `fill ${face === "none" ? "none" : face} · ink ${ink} · hover ${hover}`,
};
const recipeCaption = (variant: (typeof VARIANTS)[number], locale: SiteLocale) => {
  const { face, ink, hover } = VARIANT_RECIPE[variant];
  return inLocale(RECIPE_CAPTION, locale)(face, ink, hover);
};

const VARIANT_TABLE: Bilingual = { ko: "Accent와 Button variant 조합", en: "Accent and button variant combinations" };

const VARIANT_NOTE: Bilingual = {
  ko: "Atom은 accent와 variant 두 축만 말하고, 각 조합이 어떤 tone을 쓰는지는 color profile이 정합니다. 각 칸은 실제 Button과 Badge입니다.",
  en: "An Atom speaks only of two axes, accent and variant; the color profile decides which tone each combination uses. Each cell is a real Button and Badge.",
};

const AccentVariantGroup = () => {
  const { locale } = useSiteLocale();
  const note = useWords(VARIANT_NOTE);
  const scrollLabel = useScrollLabel(VARIANT_SCROLL);
  const tableLabel = useWords(VARIANT_TABLE);
  return (
  <Stack as="section" className={s.section} gap="md">
    <SectionHeading title="Accent × variant" description={note} />
    <ScrollRegion className={s.toneScroll} label={scrollLabel}>
      <div role="table" aria-label={tableLabel} data-testid="color-variant-matrix">
        <div role="row" className={s.toneColumns}>
          <Text role="columnheader" variant="label">Variant</Text>
          {ACCENTS.map((accent) => <Text key={accent} role="columnheader" variant="label">{accent}</Text>)}
        </div>
        {VARIANTS.map((variant) => (
          <div role="row" className={s.toneRow} key={variant}>
            <Stack role="rowheader" className={s.copy} gap="sm">
              <TokenPill token={variant} />
              <Text variant="body" ink="secondary">{recipeCaption(variant, locale)}</Text>
            </Stack>
            {ACCENTS.map((accent) => (
              <Stack role="cell" key={accent} gap="sm" align="start">
                <Button size="sm" accent={accent} variant={variant}>{accent}</Button>
                <Badge accent={accent} variant={variant}>{accent}</Badge>
              </Stack>
            ))}
          </div>
        ))}
      </div>
    </ScrollRegion>
  </Stack>
  );
};

export const ColorPage = () => (
  <Stack gap="xl">
    <PaletteMatrix />
    {GROUPS.map((group) => <ColorGroup key={group.title} {...group} />)}
    <AccentGroup />
    <AccentVariantGroup />
  </Stack>
);
