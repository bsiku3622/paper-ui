import { Icon, type IconProps } from "@studio-baeks/paper-ui";

import { homePath } from "../demo";
import { boolControl, defineSpec, enumControl, flag, pick, vocab } from "../schema";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { info: "정보" },
  en: { info: "Information" },
};

export default defineSpec({
  name: "Icon",
  blurb: { ko: "Primitive 아이콘입니다. 모양은 glyph로 글리프 표에서 고르거나 path를 children으로 넣습니다. 옆에 서는 Text 역할 이름으로 아트보드 크기를 고르고 currentColor 또는 ink로 그립니다. size를 주지 않으면 컨트롤 안에서는 그 컨트롤이 정한 크기를, 그 밖에서는 body를 쓰고, 명시한 size가 이깁니다.", en: "The primitive icon. Its shape is a glyph picked from the glyph table, or paths given as children. The artboard size is chosen by the name of the Text role beside it, and it is drawn in currentColor or ink. Without size it takes the size its control sets, and outside a control it uses body; an explicit size wins." },
  controls: [
    enumControl<IconProps, "glyph">("glyph", vocab("GLYPHS"), { initial: "info", omitted: "children" }),
    boolControl<IconProps, "aria-label">("aria-label", true, { key: "label", label: "label", example: { ko: "정보", en: "Information" }, type: "string" }),
    enumControl<IconProps, "ink">("ink", vocab("INKS")),
    enumControl<IconProps, "size">("size", vocab("ICON_SIZES"), { omitted: "auto" }),
  ],
  defaults: {},
  omitted: {
    "aria-labelledby": "the sample names the icon with a label control instead",
  },
  sheet: { strips: [{ key: "glyph" }] },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    const glyph = pick<NonNullable<IconProps["glyph"]>>(state, "glyph");
    return (
    <Icon glyph={glyph} aria-label={flag(state, "label") ? w.info : undefined} ink={pick<NonNullable<IconProps["ink"]>>(state, "ink")} size={pick<NonNullable<IconProps["size"]>>(state, "size")}>
      {glyph === undefined ? homePath : undefined}
    </Icon>
    );
  },
});
