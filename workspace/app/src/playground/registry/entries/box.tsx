import type { HTMLAttributes } from "react";

import { Box, Text, type BoxProps } from "@studio-baeks/paper-ui";
import { CONTAINERS, DIMENSIONS, MEASURES } from "@studio-baeks/paper-ui/tokens";

import { defineSpec, enumControl, local, pick, sample, vocab, type Control } from "../schema";
import { boxSample } from "./examples.css";

const KEYWORDS = ["full", "fit", "min-content", "max-content"] as const;
const HEIGHT_KEYWORDS = [...KEYWORDS, "viewport"] as const;
const widths = () => sample(
  [...DIMENSIONS, ...MEASURES.map((measure) => `measure.${measure}` as const), ...CONTAINERS.map((container) => `container.${container}` as const), ...KEYWORDS],
  "width takes any CSS length; these are the names of every family",
);
const heights = () => sample([...DIMENSIONS, ...HEIGHT_KEYWORDS], "height takes any CSS length; these are the names of every family");
const OVERFLOWS = ["visible", "hidden", "clip", "scroll", "auto"] as const;
const OVERFLOW_REASON = "Box's own overflow keywords, which are all it takes";

type BoxAxis = Exclude<keyof BoxProps, keyof HTMLAttributes<HTMLDivElement> | "as" | "ref" | "key">;

const CONTROLS: Record<BoxAxis, Control> = {
  padding: enumControl<BoxProps, "padding">("padding", vocab("SPACES")),
  paddingX: enumControl<BoxProps, "paddingX">("paddingX", vocab("SPACES")),
  paddingY: enumControl<BoxProps, "paddingY">("paddingY", vocab("SPACES")),
  width: enumControl<BoxProps, "width">("width", widths(), { initial: "md" }),
  minWidth: enumControl<BoxProps, "minWidth">("minWidth", widths()),
  maxWidth: enumControl<BoxProps, "maxWidth">("maxWidth", widths()),
  height: enumControl<BoxProps, "height">("height", heights()),
  minHeight: enumControl<BoxProps, "minHeight">("minHeight", heights()),
  maxHeight: enumControl<BoxProps, "maxHeight">("maxHeight", heights()),
  overflow: enumControl<BoxProps, "overflow">("overflow", local<BoxProps, "overflow">()(OVERFLOWS, OVERFLOW_REASON)),
  overflowX: enumControl<BoxProps, "overflowX">("overflowX", local<BoxProps, "overflowX">()(OVERFLOWS, OVERFLOW_REASON)),
  overflowY: enumControl<BoxProps, "overflowY">("overflowY", local<BoxProps, "overflowY">()(OVERFLOWS, OVERFLOW_REASON)),
  hideBelow: enumControl<BoxProps, "hideBelow">("hideBelow", vocab("BREAKPOINTS")),
};

export default defineSpec({
  name: "Box",
  blurb: { ko: "바탕이 되는 칸입니다. padding을 얹고, width·height·min/max·overflow로 box model을 정합니다. 이름 있는 크기(dimension, measure, container, 키워드)는 class가 되고, 그 밖의 CSS 길이만 화면 고유 layout을 위해 inline으로 갑니다. 면·테두리·모서리·높이·테마는 Surface가, 색은 Paint가 맡으므로 Box에는 어떤 색도 없고, flex·position·gap 책임도 열지 않습니다.", en: "The base cell. It adds padding and sets the box model with width, height, min/max and overflow. Named sizes (dimension, measure, container, keywords) become classes; only other CSS lengths go inline, for a screen's own layout. Face, border, corners, elevation and theme belong to Surface and colour to Paint, so Box holds no colour and takes no flex, position or gap duties." },
  controls: Object.values(CONTROLS),
  defaults: {},
  omitted: {
    children: "the sample's own content, written in the sample's words",
    as: "the element the sample stands on; the sample draws the one element it is about",
  },
  subject: (state) => (
    <Box
      className={boxSample}
      padding={pick<NonNullable<BoxProps["padding"]>>(state, "padding")}
      paddingX={pick<NonNullable<BoxProps["paddingX"]>>(state, "paddingX")}
      paddingY={pick<NonNullable<BoxProps["paddingY"]>>(state, "paddingY")}
      width={pick(state, "width")}
      minWidth={pick(state, "minWidth")}
      maxWidth={pick(state, "maxWidth")}
      height={pick(state, "height")}
      minHeight={pick(state, "minHeight")}
      maxHeight={pick(state, "maxHeight")}
      overflow={pick<NonNullable<BoxProps["overflow"]>>(state, "overflow")}
      overflowX={pick<NonNullable<BoxProps["overflowX"]>>(state, "overflowX")}
      overflowY={pick<NonNullable<BoxProps["overflowY"]>>(state, "overflowY")}
      hideBelow={pick<NonNullable<BoxProps["hideBelow"]>>(state, "hideBelow")}
    >
      <Text variant="caption" as="span">Box</Text>
    </Box>
  ),
});
