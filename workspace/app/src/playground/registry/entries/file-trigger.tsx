import { useState } from "react";

import { Button, FileTrigger, IconButton, Inline, Stack, Text, type FileTriggerProps } from "@studio-baeks/paper-ui";

import { glyph } from "../demo";
import { named } from "../jsx";
import { boolControl, defineSpec, enumControl, flag, local, pick, sample } from "../schema";
import { pick as inLocale, useWords } from "../../../site/locale";

const WORDS = {
  ko: { upload: "업로드하고 출력", icon: "파일 올리기", none: "고른 파일 없음", picked: "고른 파일: " },
  en: { upload: "Upload & print", icon: "Upload files", none: "No file chosen", picked: "Chosen: " },
};

export default defineSpec({
  name: "FileTrigger",
  blurb: { ko: "누르면 파일 선택창을 여는 부품입니다. native button 하나와 보이지 않는 file input을 그리고, 고르면 onFiles가 File의 진짜 배열을 한 번 받습니다. 같은 파일을 연달아 골라도 두 번 다 불리도록 input을 곧바로 비웁니다. accept · multiple · capture · disabled는 input에 걸립니다. press 장치는 없으므로 <Button as={FileTrigger}>나 <IconButton as={FileTrigger}>로 Atom의 모습을 입힙니다. 끌어 놓는 자리는 Droppable이 맡습니다.", en: "A part that opens the file chooser when pressed. It draws one native button and an invisible file input, and when files are chosen onFiles receives a real array of File once. The input is emptied right away so the same file chosen twice in a row calls it both times. accept, multiple, capture and disabled go to the input. It has no press mechanism, so <Button as={FileTrigger}> or <IconButton as={FileTrigger}> puts an Atom's look on it. Droppable owns the drop side." },
  controls: [
    enumControl<FileTriggerProps, "accept">("accept", sample([".gcode,.g,.gco", ".cfg,.conf,.txt", "image/*"], "accept is open text; these are the lists of the printer console, its config files and a photo picker"), { initial: ".gcode,.g,.gco", required: true, target: "Button" }),
    boolControl<FileTriggerProps, "multiple">("multiple", false, { target: "Button" }),
    enumControl<FileTriggerProps, "capture">("capture", local<FileTriggerProps, "capture">()(["user", "environment"], "the two cameras the capture attribute names"), { target: "Button" }),
    boolControl<FileTriggerProps, "disabled">("disabled", false, { target: "Button" }),
  ],
  defaults: { multiple: false, disabled: false },
  omitted: {
    onFiles: "a function; a select cannot hold one",
    children: "the sample's own content, written in the sample's words",
    as: "the element the sample stands on; the sample draws the one element it is about",
  },
  useHarness: () => {
    const [names, setNames] = useState<string[]>([]);
    return { names, pick: (files: File[]) => setNames(files.map((file) => file.name)) };
  },
  subject: (state, harness, locale) => {
    const w = inLocale(WORDS, locale);
    return (
      <Button
        as={FileTrigger}
        accept={pick<string>(state, "accept")}
        multiple={flag(state, "multiple")}
        capture={pick<NonNullable<FileTriggerProps["capture"]>>(state, "capture")}
        disabled={flag(state, "disabled")}
        onFiles={named("pickFiles", harness.pick)}
      >
        {glyph.file}
        {w.upload}
      </Button>
    );
  },
  Stage: ({ subject, harness }) => {
    const w = useWords(WORDS);
    return (
      <Stack gap="md" align="start">
        <Inline gap="sm" align="center">
          {subject}
          <IconButton as={FileTrigger} aria-label={w.icon} variant="hairline" onFiles={harness.pick}>{glyph.file}</IconButton>
        </Inline>
        <Text as="output" variant="caption" ink="secondary" aria-live="polite">{harness.names.length === 0 ? w.none : `${w.picked}${harness.names.join(", ")}`}</Text>
      </Stack>
    );
  },
});
