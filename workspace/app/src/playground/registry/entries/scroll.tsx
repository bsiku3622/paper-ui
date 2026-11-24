import { Scroll, Stack, Text } from "@studio-baeks/paper-ui";

import { defineSpec } from "../schema";
import { scrollSample } from "./examples.css";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { long: "내용이 상자보다 길어서 옆으로 스크롤되는 줄입니다. 이때만 Tab으로 닿고 방향키로 움직입니다.", short: "들어가는 줄", longLabel: "넘치는 상자", shortLabel: "들어가는 상자", note: "아래 상자는 내용이 들어가므로 Tab 정지가 아닙니다." },
  en: { long: "A line longer than its box, so it scrolls sideways. Only then does Tab reach it and the arrow keys move it.", short: "A line that fits", longLabel: "Overflowing box", shortLabel: "Fitting box", note: "The box below fits its content, so it is not a Tab stop." },
};

export default defineSpec({
  name: "Scroll",
  blurb: {
    ko: "넘칠 때만 키보드가 닿는 스크롤 상자입니다. 내용이 옆으로든 위아래로든 상자보다 크면 tabIndex 0과 region 역할, 필수 label이 붙고, 들어가면 평범한 상자입니다. 넘침은 크기 변화와 글꼴 로드 뒤에 다시 잽니다.",
    en: "A scroll box the keyboard reaches only when it overflows. When its content is bigger than the box, sideways or vertically, it gets tabIndex 0, the region role and the required label, and when the content fits it is a plain box. The overflow is measured again on size changes and after fonts load.",
  },
  controls: [],
  defaults: {},
  omitted: {
    as: "the element the sample stands on; the sample draws the one element it is about",
    label: "the name the sample speaks in its own words",
    children: "the sample's own content, written in the sample's words",
  },
  subject: (_state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    return (
      <Stack gap="md" align="start">
        <Scroll label={w.longLabel} className={scrollSample}>{w.long}</Scroll>
        <Text variant="caption">{w.note}</Text>
        <Scroll label={w.shortLabel} className={scrollSample}>{w.short}</Scroll>
      </Stack>
    );
  },
});
