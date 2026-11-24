import { Inline, Radio, Text, type RadioProps, type TextProps } from "@studio-baeks/paper-ui";

import { boolControl, defineSpec, enumControl, flag, pick, textControl, vocab, words } from "../schema";

export default defineSpec({
  name: "Radio",
  blurb: { ko: "여럿 중 하나를 고르는 개별 입력입니다. 고르면 primary의 solid 면 가운데 wash 점이 앉고, 꺼진 원은 Checkbox처럼 control.mark 면에 border.base 선 한 줄(라이트는 흰 면에 회색 선)입니다. 다크에서는 선이 면과 같은 색이라 꺼진 원이 선 없는 면으로 읽힙니다. 관련 선택지는 화면에서 묶고, 오류는 같은 묶음의 Radio에 모두 status로 알립니다.", en: "A single input for choosing one of several. When chosen, a wash dot sits in a primary solid face; an off circle is a control.mark face with one border.base line (a white face with a grey line in light), like Checkbox. In dark the line is the colour of the face, so an off circle reads as a lineless face. Group related choices on screen, and report an error with status on every Radio in the group." },
  controls: [
    boolControl<RadioProps, "defaultChecked">("defaultChecked", true, { key: "checked" }),
    enumControl<RadioProps, "status">("status", vocab("CHOICE_STATUSES")),
    enumControl<RadioProps, "size">("size", vocab("CONTROL_SIZES")),
    boolControl<RadioProps, "disabled">("disabled"),
    textControl<TextProps, "children">("children", { ko: "옵션", en: "Option" }, { key: "label", target: "Text" }),
  ],
  defaults: { size: "md" },
  sheet: { matrix: { rows: "status", columns: "checked" }, strips: [{ key: "size" }, { key: "disabled" }, { key: "disabled", with: { checked: false } }] },
  subject: (state) => (
    <Inline as="label" gap="sm" align="center">
      <Radio key={String(flag(state, "checked"))} defaultChecked={flag(state, "checked")} status={pick<NonNullable<RadioProps["status"]>>(state, "status")} size={pick<NonNullable<RadioProps["size"]>>(state, "size")} disabled={flag(state, "disabled")} />
      <Text variant="body" as="span">{words(state, "label")}</Text>
    </Inline>
  ),
});
