import { Paint, Text, type PaintProps } from "@studio-baeks/paper-ui";

import { boolControl, defineSpec, enumControl, faceProps, flag, pick, vocab, boxAxes } from "../schema";
import { paintSample } from "./examples.css";

export default defineSpec({
  name: "Paint",
  blurb: { ko: "Box 위에 accent × variant를 입히는 primitive입니다. accent는 의미를, variant는 시각 무게를 고르고 둘의 조합은 하나의 지도에서 옵니다. accent는 선과 글자를 고르므로 accent 없이는 선도 글자 색도 입히지 않지만, fill의 면과 shadow는 accent 없이도 그려집니다. solid와 soft는 자기 면을 칠하고, 나머지 넷의 면은 fill이 고르며 안 주면 투명입니다. 그림자는 면이 있을 때만 받습니다. hoverable은 포인터가 올라갈 수 있는 환경에서, 막히지 않은 대상에만 hover 색을 띄웁니다. selected는 data-selected를 달고, hairline·ghost·muted는 그 속성을 읽어 선택된 면을 입습니다. Button과 Badge가 이 위에 섭니다.", en: "The primitive that puts accent × variant on a Box. accent chooses the meaning and variant the visual weight, and their combination comes from one map. accent chooses the line and the ink, so without it neither is put on, but the face of fill and shadow are still drawn without it. solid and soft paint their own face; the face of the other four is chosen by fill and is transparent without one. A shadow lands only on a face. hoverable shows the hover colour only in environments where a pointer can hover, and only on targets that are not blocked. selected sets data-selected, and hairline, ghost and muted read it to wear the selected face. Button and Badge stand on this." },
  controls: [
    enumControl<PaintProps, "accent">("accent", vocab("ACCENTS"), { initial: "primary" }),
    enumControl<PaintProps, "variant">("variant", vocab("VARIANTS")),
    enumControl<PaintProps, "fill">("fill", vocab("SURFACE_FILLS"), { behaviorOnly: "only hairline, dashed, ghost and muted have a face to choose" }),
    boolControl<PaintProps, "shadow">("shadow", false, { behaviorOnly: "only a face casts one: solid, soft, or a fill" }),
    boolControl<PaintProps, "hoverable">("hoverable"),
    boolControl<PaintProps, "selected">("selected"),
    boolControl<PaintProps, "aria-disabled">("aria-disabled", false, { key: "disabled", label: "aria-disabled" }),
  ],
  defaults: { variant: "solid" },
  omitted: {
    ...boxAxes(),
    children: "the sample's own content, written in the sample's words",
    as: "the element the sample stands on; the sample draws the one element it is about",
  },
  subject: (state) => (
    <Paint
      data-testid="paint-example"
      className={paintSample}
      accent={pick<NonNullable<PaintProps["accent"]>>(state, "accent")}
      variant={pick<NonNullable<PaintProps["variant"]>>(state, "variant")}
      {...faceProps(state)}
      hoverable={flag(state, "hoverable")}
      selected={flag(state, "selected")}
      aria-disabled={flag(state, "disabled") || undefined}
      padding="md"
      width="md"
    >
      <Text as="span" ink="inherit">accent × variant</Text>
    </Paint>
  ),
});
