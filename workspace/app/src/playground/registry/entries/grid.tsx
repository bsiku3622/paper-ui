import { Grid, Surface, Text, type GridProps } from "@studio-baeks/paper-ui";

import { defineSpec, enumControl, pick, sample, vocab, boxAxes } from "../schema";

const CELLS = [1, 2, 3, 4, 5, 6];

export default defineSpec({
  name: "Grid",
  blurb: { ko: "Box의 여백·크기·ref 계약에 grid 배치를 더합니다. columns는 양의 정수 또는 CSS track 선언이고, base · sm · md · lg · xl로 분기점마다 다른 값을 줄 수 있습니다.", en: "Adds grid placement to Box's spacing, size and ref contract. columns is a positive integer or a CSS track declaration, and base, sm, md, lg and xl can each give a different value per breakpoint." },
  controls: [
    enumControl<GridProps, "columns">("columns", sample(["1", "2", "3"] as const, "columns takes any positive integer or track list"), { initial: "3", rootDefault: "1" }),
    enumControl<GridProps, "rows">("rows", sample(["1", "2", "3"] as const, "rows takes any positive integer or track list")),
    enumControl<GridProps, "autoFlow">("autoFlow", sample(["row", "column", "dense", "row dense", "column dense"] as const, "gridAutoFlow takes the CSS keywords; these are the ones that change where six cells land")),
    enumControl<GridProps, "gap">("gap", vocab("SPACES"), { initial: "sm" }),
    enumControl<GridProps, "rowGap">("rowGap", vocab("SPACES")),
    enumControl<GridProps, "columnGap">("columnGap", vocab("SPACES")),
    enumControl<GridProps, "align">("align", vocab("ALIGNS")),
    enumControl<GridProps, "justify">("justify", vocab("JUSTIFIES")),
    enumControl<GridProps, "justifyItems">("justifyItems", vocab("JUSTIFY_ITEMS")),
  ],
  defaults: {},
  omitted: {
    ...boxAxes(),
    children: "the sample's own content, written in the sample's words",
    as: "the element the sample stands on; the sample draws the one element it is about",
  },
  subject: (state) => {
    const columns = pick(state, "columns");
    const rows = pick(state, "rows");
    return (
      <Grid
        data-testid="grid-example"
        columns={columns === undefined ? undefined : Number(columns)}
        rows={rows === undefined ? undefined : Number(rows)}
        autoFlow={pick<NonNullable<GridProps["autoFlow"]>>(state, "autoFlow")}
        gap={pick<NonNullable<GridProps["gap"]>>(state, "gap")}
        rowGap={pick<NonNullable<GridProps["rowGap"]>>(state, "rowGap")}
        columnGap={pick<NonNullable<GridProps["columnGap"]>>(state, "columnGap")}
        align={pick<NonNullable<GridProps["align"]>>(state, "align")}
        justify={pick<NonNullable<GridProps["justify"]>>(state, "justify")}
        justifyItems={pick<NonNullable<GridProps["justifyItems"]>>(state, "justifyItems")}
        width="full"
      >
        {CELLS.map((cell) => (
          <Surface key={cell} border radius="sm" padding="md"><Text>{cell}</Text></Surface>
        ))}
      </Grid>
    );
  },
});
