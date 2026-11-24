import { useState } from "react";

import { Button, Inline, SelectableGroup, Stack, Text, type SelectableGroupProps } from "@studio-baeks/paper-ui";

import { named } from "../jsx";
import { boolControl, defineSpec, enumControl, flag, local, pick } from "../schema";
import { control } from "./examples.css";
import { pick as inLocale, useWords } from "../../../site/locale";

const WORDS = {
  ko: { label: "정렬 선택", left: "왼쪽", center: "가운데", unavailable: "사용 불가", right: "오른쪽", selected: "선택: ", none: "없음", removeRight: "오른쪽 제거", restoreRight: "오른쪽 복원" },
  en: { label: "Choose alignment", left: "Left", center: "Center", unavailable: "Unavailable", right: "Right", selected: "Selected: ", none: "none", removeRight: "Remove right", restoreRight: "Restore right" },
};

export default defineSpec({
  name: "SelectableGroup",
  blurb: { ko: "Selectable 항목의 단일·복수 선택과 그룹 focus 탐색을 연결합니다. 그룹은 요소 하나이고 as={Inline}이면 그 요소가 항목을 늘어놓습니다. 항목은 click으로 선택을 바꾸는 native button입니다. 선택과 focus는 별도 상태이고, role을 주면 항목이 그 role의 aria로 선택을 알립니다.", en: "Connects single or multiple selection of Selectable items with focus navigation in the group. The group is one element, and with as={Inline} that element lays out the items. Each item is a native button that changes selection on click. Selection and focus are separate states, and given a role, the items report selection with that role's aria." },
  controls: [
    enumControl<SelectableGroupProps, "selectionMode">("selectionMode", local<SelectableGroupProps, "selectionMode">()(["single", "multiple"], "SelectableGroup's own two selection modes")),
    boolControl<SelectableGroupProps, "selectionRequired">("selectionRequired", false, { behaviorOnly: "a required selection only refuses the last deselect, which a static render does not show" }),
    boolControl<SelectableGroupProps, "disabled">("disabled"),
    enumControl<SelectableGroupProps, "orientation">("orientation", local<SelectableGroupProps, "orientation">()(["horizontal", "vertical", "both"], "ORIENTATIONS plus RovingFocus's own 'both', which the group inherits"), { behaviorOnly: "the axis is the arrow keys that move focus, which a static render does not show" }),
    enumControl<SelectableGroupProps, "dir">("dir", local<SelectableGroupProps, "dir">()(["ltr", "rtl"], "the two writing directions"), { omitted: "inherit", behaviorOnly: "the direction flips which arrow key is next, which a static render does not show" }),
    // The sample starts with loop on so the arrow keys wrap; the component default stays off.
    boolControl<SelectableGroupProps, "loop">("loop", true, { behaviorOnly: "wrapping happens on a key press, which a static render does not show" }),
  ],
  defaults: { selectionMode: "single", selectionRequired: false, disabled: false, orientation: "horizontal", loop: false },
  omitted: {
    currentValue: "state the sample drives itself as it is used, not a value to choose",
    defaultCurrentValue: "the sample starts at its selected item",
    onCurrentValueChange: "a function; a select cannot hold one",
    selectedValues: "state the sample drives itself as it is used, not a value to choose",
    defaultSelectedValues: "the sample is controlled, so the stage can read what is selected",
    onSelectedValuesChange: "a function; a select cannot hold one",
    onChange: "typed never; selection is reported through onSelectedValuesChange",
    children: "the sample's own content, written in the sample's words",
    as: "the sample sets it to Inline so the group lays out its items",
  },
  useHarness: () => {
    const [values, setValues] = useState<string[]>(["left"]);
    const [last, setLast] = useState(true);
    return { values, setValues, last, toggleLast: () => setLast((value) => !value) };
  },
  subject: (state, { values, setValues, last }, locale) => {
    const w = inLocale(WORDS, locale);
    return (
    <SelectableGroup
      as={Inline}
      gap="sm"
      wrap
      aria-label={w.label}
      selectionMode={pick<NonNullable<SelectableGroupProps["selectionMode"]>>(state, "selectionMode")}
      selectionRequired={flag(state, "selectionRequired")}
      disabled={flag(state, "disabled")}
      orientation={pick<NonNullable<SelectableGroupProps["orientation"]>>(state, "orientation")}
      dir={pick<NonNullable<SelectableGroupProps["dir"]>>(state, "dir")}
      loop={flag(state, "loop")}
      selectedValues={values}
      onSelectedValuesChange={named("setSelectedValues", setValues)}
    >
      <SelectableGroup.Item value="left" className={control}>{w.left}</SelectableGroup.Item>
      <SelectableGroup.Item value="center" className={control}>{w.center}</SelectableGroup.Item>
      <SelectableGroup.Item value="unavailable" disabled className={control}>{w.unavailable}</SelectableGroup.Item>
      {last && <SelectableGroup.Item value="right" className={control}>{w.right}</SelectableGroup.Item>}
    </SelectableGroup>
    );
  },
  Stage: ({ subject, harness }) => {
    const w = useWords(WORDS);
    return (
    <Stack gap="md" align="start">
      {subject}
      <Text as="output" aria-live="polite">{w.selected}{harness.values.join(", ") || w.none}</Text>
      <Button onClick={harness.toggleLast}>{harness.last ? w.removeRight : w.restoreRight}</Button>
    </Stack>
    );
  },
});
