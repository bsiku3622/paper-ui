import type { ElementType } from "react";

import { Badge, IconButton, type IconButtonProps } from "@studio-baeks/paper-ui";

import { glyph, stay } from "../demo";
import { boolControl, defineSpec, enumControl, faceProps, flag, pick, sample, vocab } from "../schema";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { add: "추가" },
  en: { add: "Add" },
};

export default defineSpec({
  name: "IconButton",
  blurb: { ko: "아이콘만 담는 정사각 버튼입니다. Button과 분리해 iconSize와 접근성 이름(aria-label 또는 aria-labelledby)을 명시하고, selected는 hairline · ghost · muted에서 Button과 같이 동작합니다. 안의 Icon은 iconSize를 주지 않으면 컨트롤 높이를 따릅니다.", en: "A square button that holds only an icon. Apart from Button, it states iconSize and the accessible name (aria-label or aria-labelledby) explicitly, and its selected works as Button's does on hairline, ghost and muted. The Icon inside follows the control height unless iconSize is given." },
  controls: [
    enumControl<IconButtonProps, "accent">("accent", vocab("ACCENTS")),
    enumControl<IconButtonProps, "variant">("variant", vocab("VARIANTS")),
    enumControl<IconButtonProps, "fill">("fill", vocab("SURFACE_FILLS"), { behaviorOnly: "only hairline, dashed, ghost and muted have a face to choose" }),
    boolControl<IconButtonProps, "shadow">("shadow", false, { behaviorOnly: "only a face casts one: solid, soft, or a fill" }),
    enumControl<IconButtonProps, "size">("size", vocab("CONTROL_SIZES")),
    enumControl<IconButtonProps, "shape">("shape", vocab("CONTROL_SHAPES")),
    enumControl<IconButtonProps, "iconSize">("iconSize", vocab("ICON_SIZES"), { omitted: "auto" }),
    boolControl<IconButtonProps, "selected">("selected", false, { type: "boolean", behaviorOnly: "selected shows only on hairline, ghost and muted" }),
    boolControl<IconButtonProps, "badge">("badge", false, { example: { ko: "알림 숫자", en: "count" }, type: "ReactNode" }),
    boolControl<IconButtonProps, "disabled">("disabled"),
    enumControl<IconButtonProps<ElementType>, "as">("as", sample(["button", "a"] as const, "the two elements a button-shaped control renders as; as takes any tag")),
  ],
  defaults: { accent: "primary", variant: "solid", size: "md", shape: "pill", as: "button" },
  omitted: {
    "aria-label": "the accessible name, written in the sample's words",
    "aria-labelledby": "the name by reference; the sample names itself with aria-label, and one of the two is required",
    children: "the icon drawn inside, which the sample picks",
  },
  sheet: { matrix: { rows: "accent", columns: "variant" }, strips: [{ key: "size" }, { key: "shape" }] },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    const common = {
      accent: pick<NonNullable<IconButtonProps["accent"]>>(state, "accent"),
      variant: pick<NonNullable<IconButtonProps["variant"]>>(state, "variant"),
      ...faceProps(state),
      size: pick<NonNullable<IconButtonProps["size"]>>(state, "size"),
      shape: pick<NonNullable<IconButtonProps["shape"]>>(state, "shape"),
      iconSize: pick<NonNullable<IconButtonProps["iconSize"]>>(state, "iconSize"),
      badge: flag(state, "badge") ? <Badge accent="info" variant="solid" size="xs">3</Badge> : undefined,
      disabled: flag(state, "disabled"),
      "aria-label": w.add,
    };
    const selection = (flag(state, "selected") ? { selected: true } : {}) as { selected?: undefined };
    return pick(state, "as") === "a" ? <IconButton as="a" href="/playground/icon-button" onClick={stay} {...common} {...selection}>{glyph.plus}</IconButton> : <IconButton {...common} {...selection}>{glyph.plus}</IconButton>;
  },
});
