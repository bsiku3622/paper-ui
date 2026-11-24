import { Box, DescriptionList, Surface, type DescriptionListItemProps, type DescriptionListProps } from "@studio-baeks/paper-ui";

import { boolControl, defineSpec, enumControl, flag, pick, vocab } from "../schema";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { revision: "마지막 변경", revisionValue: "2026-11-24 09:41 에 바뀐 분기 요약의 세 번째 개정본", name: "이름", nameValue: "분기 보고서", kind: "형식", kindValue: "문서", size: "크기", sizeValue: "2,481 KB", owner: "담당", ownerValue: "백재원" },
  en: { revision: "Last change", revisionValue: "Third revision of the quarterly summary, changed 2026-11-24 09:41", name: "Name", nameValue: "Quarterly report", kind: "Format", kindValue: "Document", size: "Size", sizeValue: "2,481 KB", owner: "Owner", ownerValue: "Jaewon Baek" },
};

export default defineSpec({
  name: "DescriptionList",
  blurb: {
    ko: "읽기 전용 이름과 값의 줄입니다. 의미는 dl 안의 div로 묶은 dt와 dd이고, 줄 사이의 선은 요소가 아니라 CSS 선입니다. rows는 labelWidth만큼의 이름 칸 옆에 값을 두고 줄 사이에 가는 선을 긋되 마지막 줄 뒤에는 긋지 않으며, grid는 min 이상의 칸에 이름 위로 값을 두고 선이 없습니다. 이름은 body의 secondary 잉크, 값은 body의 기본 잉크입니다. 항목의 mono와 numeric은 값의 서체와 숫자 모양을, truncate는 값을 한 줄로 줄이고 문자열이면 전체 글을 title에 남깁니다. items 배열은 받지 않고 항목은 자식으로만 씁니다.",
    en: "Read-only rows of a label and a value. Its meaning is dt and dd grouped in a div inside a dl, and the lines between rows are CSS lines, not elements. rows puts the value beside a label column of labelWidth with a hairline between rows and none after the last, and grid puts the value under its label in cells of at least min with no lines. The label is body text in the secondary ink and the value is body text in the primary ink. An item's mono and numeric set the value's family and figures, and truncate puts the value on one line and, for a string, keeps the full text in title. There is no items array; items are written as children.",
  },
  controls: [
    enumControl<DescriptionListProps, "layout">("layout", vocab("DESCRIPTION_LAYOUTS")),
    boolControl<DescriptionListProps, "dividers">("dividers", true),
    enumControl<DescriptionListProps, "labelWidth">("labelWidth", vocab("DIMENSIONS")),
    enumControl<DescriptionListProps, "min">("min", vocab("DIMENSIONS")),
    boolControl<DescriptionListItemProps, "mono">("mono", false, { target: "DescriptionList.Item" }),
    boolControl<DescriptionListItemProps, "numeric">("numeric", false, { target: "DescriptionList.Item" }),
    boolControl<DescriptionListItemProps, "truncate">("truncate", false, { target: "DescriptionList.Item" }),
  ],
  defaults: { layout: "rows", dividers: true, labelWidth: "sm", min: "md" },
  omitted: {
    children: "the sample's own content, written in the sample's words",
    label: "the term of each item, written in the sample's words",
  },
  sheet: { matrix: { rows: "layout", columns: "mono" }, strips: [{ key: "truncate" }, { key: "numeric" }] },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    return (
      <DescriptionList
        layout={pick<NonNullable<DescriptionListProps["layout"]>>(state, "layout")}
        dividers={flag(state, "dividers")}
        labelWidth={pick<NonNullable<DescriptionListProps["labelWidth"]>>(state, "labelWidth")}
        min={pick<NonNullable<DescriptionListProps["min"]>>(state, "min")}
      >
        <DescriptionList.Item label={w.revision} mono={flag(state, "mono")} numeric={flag(state, "numeric")} truncate={flag(state, "truncate")}>{w.revisionValue}</DescriptionList.Item>
        <DescriptionList.Item label={w.name}>{w.nameValue}</DescriptionList.Item>
        <DescriptionList.Item label={w.kind}>{w.kindValue}</DescriptionList.Item>
        <DescriptionList.Item label={w.size} numeric>{w.sizeValue}</DescriptionList.Item>
        <DescriptionList.Item label={w.owner}>{w.ownerValue}</DescriptionList.Item>
      </DescriptionList>
    );
  },
  Stage: ({ subject }) => (
    <Surface fill="canvas" radius="md" padding="lg" width="full">
      <Box width={300} maxWidth="full">{subject}</Box>
    </Surface>
  ),
});
