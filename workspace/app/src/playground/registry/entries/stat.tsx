import { Stat, Surface, type StatProps } from "@studio-baeks/paper-ui";

import { defineSpec, enumControl, pick, textControl, vocab, words } from "../schema";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { second: "지연", secondValue: "38", secondUnit: "ms", third: "대기 중인 요청", thirdValue: "7", thirdNote: "하루 넘은 것 2건" },
  en: { second: "Latency", secondValue: "38", secondUnit: "ms", third: "Pending requests", thirdValue: "7", thirdNote: "2 older than a day" },
};

export default defineSpec({
  name: "Stat",
  blurb: {
    ko: "이름표가 붙은 숫자 하나이고, 여럿은 Stat.Group이 늘어놓습니다. 이름은 caption의 ink.secondary(tertiary가 아님)이고, 값은 size가 heading · title · display 중 하나로 고르며 numeric입니다. 단위는 값 뒤에 기준선을 맞추고, note는 값 아래의 짧은 덧붙임이며 tone은 note의 글자색만 칠합니다(note 없이 tone만 주면 개발 중 오류). 면도 선도 그림자도 구분선도 없어서 면이 필요하면 앱이 Panel이나 Surface에 넣습니다. Stat은 dl · dt · dd이고 Stat.Group은 칸의 최소 너비 min을 지키는 auto-fit 격자입니다.",
    en: "One labelled figure, and Stat.Group lays several out. The label is the caption in ink.secondary (not tertiary), the value is numeric in the role size picks (heading, title or display), the unit sits after the value on its baseline, and the note is a short remark under it whose colour tone alone sets (a tone without a note is a development error). There is no face, line, shadow or divider: when it needs a face the app puts it in a Panel or a Surface. A Stat is a dl with dt and dd, and Stat.Group is an auto-fit grid that keeps its narrowest cell at min.",
  },
  controls: [
    textControl<StatProps, "label">("label", { ko: "처리량", en: "Throughput" }),
    textControl<StatProps, "value">("value", "12.4"),
    textControl<StatProps, "unit">("unit", "MB/s"),
    textControl<StatProps, "note">("note", { ko: "지난주보다 3% 늘었습니다", en: "+3% from last week" }),
    enumControl<StatProps, "tone">("tone", vocab("STATUSES")),
    enumControl<StatProps, "size">("size", vocab("STAT_SIZES"), { rootDefault: "md" }),
  ],
  defaults: { size: "md" },
  sheet: { matrix: { rows: "size", columns: "tone" } },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    const size = pick<NonNullable<StatProps["size"]>>(state, "size");
    const note = words(state, "note");
    return (
      <Stat.Group>
        <Stat label={words(state, "label")} value={words(state, "value")} unit={words(state, "unit")} note={note === "" ? undefined : note} tone={note === "" ? undefined : pick<NonNullable<StatProps["tone"]>>(state, "tone")} size={size} />
        <Stat label={w.second} value={w.secondValue} unit={w.secondUnit} size={size} />
        <Stat label={w.third} value={w.thirdValue} note={w.thirdNote} size={size} />
      </Stat.Group>
    );
  },
  Stage: ({ subject }) => (
    <Surface fill="canvas" radius="md" padding="lg" width="full">
      {subject}
    </Surface>
  ),
});
