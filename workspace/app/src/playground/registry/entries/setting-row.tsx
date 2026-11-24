import { Box, Field, SettingRow, Surface, Switch, type SettingRowProps } from "@studio-baeks/paper-ui";

import { boolControl, defineSpec, enumControl, flag, pick, textControl, vocab, words } from "../schema";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { label: "동기화", description: "여러 기기의 사본을 같게 맞춥니다.", name: "이름" },
  en: { label: "Sync", description: "Keeps the copies on every device equal.", name: "Name" },
};

export default defineSpec({
  name: "SettingRow",
  blurb: {
    ko: "결정 하나를 한 줄에 놓습니다. 이름(과 설명)이 앞에, 컨트롤이 끝에 서고, 입력이 아니라 결정이라 오류 칸은 없습니다. FormField와 같은 id 배선을 써서 label의 htmlFor와 컨트롤의 id, 설명의 aria-describedby, disabled, required가 컨트롤에 닿고, label을 누르면 Switch나 Checkbox가 바뀝니다. orientation이 vertical이면 이름 아래에 컨트롤이 놓이고, 폭이 좁은 horizontal 줄에서는 넓은 컨트롤이 이름 밑으로 내려갑니다. SettingRow.List는 줄들을 ul로 묶고 줄 사이에 선 하나를 긋습니다(마지막 줄 아래는 없음). 이 Playground의 본문은 horizontal이면 Switch, vertical이면 Field를 놓습니다.",
    en: "One decision on one line. The name (and description) stands at the start and the control at the end; it is a decision, not an entry, so there is no error slot. It uses the id wiring of FormField, so the label's htmlFor, the control's id, the description's aria-describedby, disabled and required reach the control, and pressing the label flips a Switch or Checkbox. With vertical the control sits under the name, and in a narrow horizontal row a wide control drops beneath the name. SettingRow.List wraps rows in a ul and draws one line between them (none below the last). This Playground's subject puts a Switch in a horizontal row and a Field in a vertical one.",
  },
  controls: [
    textControl<SettingRowProps, "label">("label", { ko: "동기화", en: "Sync" }),
    boolControl<SettingRowProps, "description">("description", true, { example: { ko: "이름 아래의 한 줄 설명", en: "a line under the name" }, type: "ReactNode" }),
    enumControl<SettingRowProps, "orientation">("orientation", vocab("ORIENTATIONS")),
    boolControl<SettingRowProps, "disabled">("disabled"),
  ],
  defaults: { orientation: "horizontal" },
  omitted: {
    id: "set by the SettingRow itself so its label and control stay joined",
    required: "a form constraint, which the sample has no form to show",
    children: "the control the row holds, which the sample picks by orientation",
  },
  sheet: { strips: [{ key: "orientation" }, { key: "disabled" }] },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    const orientation = pick<NonNullable<SettingRowProps["orientation"]>>(state, "orientation");
    return (
      <SettingRow
        label={words(state, "label")}
        description={flag(state, "description") ? w.description : undefined}
        orientation={orientation}
        disabled={flag(state, "disabled")}
      >
        {orientation === "vertical" ? <Field placeholder={w.name} /> : <Switch />}
      </SettingRow>
    );
  },
  Stage: ({ subject }) => (
    <Surface fill="canvas" radius="md" padding="lg" width="full">
      <Box width="full">{subject}</Box>
    </Surface>
  ),
});
