import { Slider, type SliderProps } from "@studio-baeks/paper-ui";

import { boolControl, defineSpec, enumControl, flag, pick, sample, vocab } from "../schema";
import { narrow } from "./examples.css";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { label: "월 예산" },
  en: { label: "Monthly budget" },
};

export default defineSpec({
  name: "Slider",
  blurb: { ko: "범위 안의 값 하나를 끌어서 고릅니다. native range라 끌기 · 방향키 · 폼은 브라우저가 맡고, 막대는 Switch 트랙과 같은 높이입니다. 채워진 부분은 primary의 solid 면이고, 손잡이는 control.thumb 면에 primary solid 테를 두른 원이고, 지름이 막대 높이입니다. origin을 주면 채움이 그 값에서 손잡이까지 이어집니다. onValueCommit(value)은 값을 바꾸기를 마쳤을 때 마지막 값을 한 번 알리고, onChange는 움직이는 동안 계속 불립니다.", en: "Chooses one value in a range by dragging. It is a native range, so dragging, arrow keys and forms are the browser's, and the bar has the same height as the Switch track. The filled part is a primary solid face, and the thumb is a circle with a primary solid ring on a control.thumb face whose diameter is the bar height. With origin, the fill runs from that value to the thumb. onValueCommit(value) fires once with the final number when a change is finished, while onChange keeps firing as it moves." },
  controls: [
    boolControl<SliderProps, "min">("min", false, { example: { ko: "-100", en: "-100" }, type: "number" }),
    boolControl<SliderProps, "max">("max", false, { example: { ko: "200", en: "200" }, type: "number" }),
    boolControl<SliderProps, "origin">("origin", false, { example: { ko: "0, min과 함께", en: "0, with min" }, type: "number" }),
    enumControl<SliderProps, "step">("step", sample(["1", "5", "10"] as const, "step takes any positive number")),
    enumControl<SliderProps, "status">("status", vocab("CHOICE_STATUSES")),
    enumControl<SliderProps, "size">("size", vocab("CONTROL_SIZES")),
    boolControl<SliderProps, "disabled">("disabled"),
  ],
  defaults: { size: "md" },
  omitted: {
    value: "state the sample drives itself as it is used, not a value to choose",
    defaultValue: "the sample starts at its own value",
    onValueCommit: "a callback; it fires once with the final number when a change is finished, and has nothing to look at",
  },
  sheet: { strips: [{ key: "size" }, { key: "status" }, { key: "disabled" }] },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    const [min, max, origin] = [flag(state, "min"), flag(state, "max"), flag(state, "origin")];
    const step = pick(state, "step");
    return (
      <Slider
        key={`${min}${max}${origin}`}
        aria-label={w.label}
        defaultValue={min ? -40 : 50}
        min={min ? -100 : undefined}
        max={max ? 200 : undefined}
        origin={origin ? 0 : undefined}
        step={step === undefined ? undefined : Number(step)}
        status={pick<NonNullable<SliderProps["status"]>>(state, "status")}
        size={pick<NonNullable<SliderProps["size"]>>(state, "size")}
        disabled={flag(state, "disabled")}
      />
    );
  },
  Stage: ({ subject }) => <div className={narrow}>{subject}</div>,
});
