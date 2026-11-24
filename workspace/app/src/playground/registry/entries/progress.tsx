import { Progress, type ProgressProps } from "@studio-baeks/paper-ui";

import { boolControl, defineSpec, enumControl, flag, pick, vocab } from "../schema";
import { wide } from "./examples.css";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { label: "출력 진행률" },
  en: { label: "Print progress" },
};

export default defineSpec({
  name: "Progress",
  blurb: { ko: "얼마나 되었는지를 보이는 막대입니다. native progress라 값 · 상한 · 역할은 브라우저가 맡고, max의 기본값은 native를 따릅니다. 값을 주지 않으면 막대 전체가 맥동하는 미정 진행입니다. 홈은 control.track, 채움은 accent의 solid 면이고 너비는 state 역할로 움직입니다. 막대는 같은 size의 Slider 트랙과 같은 높이이고, variant의 line은 size와 무관한 얇은 줄 하나입니다. 접근성 이름은 필수이고 aria-label 또는 aria-labelledby 중 하나입니다.", en: "A bar that shows how far something is. It is a native progress, so the value, the bound and the role are the browser's, and max keeps its native default. Without a value the whole bar pulses as an open-ended progress. The groove is control.track and the fill is the accent's solid face, whose width moves with the state role. The bar is as tall as the track of a Slider of the same size, and the line variant is one thin line whatever the size. The accessible name is required, one of aria-label or aria-labelledby." },
  controls: [
    boolControl<ProgressProps, "value">("value", true, { example: { ko: "0.6", en: "0.6" }, type: "number" }),
    enumControl<ProgressProps, "accent">("accent", vocab("ACCENTS")),
    enumControl<ProgressProps, "variant">("variant", vocab("PROGRESS_VARIANTS")),
    enumControl<ProgressProps, "size">("size", vocab("CONTROL_SIZES")),
  ],
  defaults: { accent: "primary", variant: "track", size: "md" },
  omitted: {
    "aria-label": "the accessible name, written in the sample's words",
    "aria-labelledby": "the name by reference; the sample names itself with aria-label, and one of the two is required",
    max: "the sample's value is a fraction of one; a max would only rescale it",
  },
  sheet: { strips: [{ key: "size" }, { key: "variant" }, { key: "accent" }] },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    return (
      <Progress
        aria-label={w.label}
        value={flag(state, "value") ? 0.6 : undefined}
        accent={pick<NonNullable<ProgressProps["accent"]>>(state, "accent")}
        variant={pick<NonNullable<ProgressProps["variant"]>>(state, "variant")}
        size={pick<NonNullable<ProgressProps["size"]>>(state, "size")}
      />
    );
  },
  Stage: ({ subject }) => <div className={wide}>{subject}</div>,
});
