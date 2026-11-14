import { Progress, type ProgressProps } from "@studio-baeks/paper-ui";

import { defineSpec, enumControl, pick, vocab } from "../schema";
import { wide } from "./examples.css";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { label: "출력 진행률" },
  en: { label: "Print progress" },
};

export default defineSpec({
  name: "Progress",
  blurb: { ko: "얼마나 되었는지를 보이는 막대입니다. native progress라 값 · 상한 · 역할은 브라우저가 맡고, max의 기본값은 native를 따릅니다. 값을 주지 않으면 막대 전체가 맥동하는 미정 진행입니다. 홈은 control.track, 채움은 accent의 solid 면이고 너비는 state 역할로 움직입니다. size는 막대의 두께이고 길이 scale의 한 단계씩(xs · sm · md)입니다. 접근성 이름(aria-label)은 필수입니다.", en: "A bar that shows how far something is. It is a native progress, so the value, the bound and the role are the browser's, and max keeps its native default. Without a value the whole bar pulses as an open-ended progress. The groove is control.track and the fill is the accent's solid face, whose width moves with the state role. size is the bar's thickness, one step each of the length scale (xs, sm, md). The accessible name (aria-label) is required." },
  controls: [
    enumControl<ProgressProps, "accent">("accent", vocab("ACCENTS")),
    enumControl<ProgressProps, "size">("size", vocab("PROGRESS_SIZES")),
  ],
  defaults: { accent: "primary", size: "md" },
  sheet: { strips: [{ key: "size" }, { key: "accent" }] },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    return (
      <Progress
        aria-label={w.label}
        value={60}
        max={100}
        accent={pick<NonNullable<ProgressProps["accent"]>>(state, "accent")}
        size={pick<NonNullable<ProgressProps["size"]>>(state, "size")}
      />
    );
  },
  Stage: ({ subject }) => <div className={wide}>{subject}</div>,
});
