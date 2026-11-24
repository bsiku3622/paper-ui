import { useState } from "react";

import { Button, FileDrop, FileTrigger, Stack, Text, type FileDropProps } from "@studio-baeks/paper-ui";

import { glyph } from "../demo";
import { named } from "../jsx";
import { boolControl, defineSpec, enumControl, flag, pick, sample } from "../schema";
import { dropTarget } from "./examples.css";
import { pick as inLocale, useWords } from "../../../site/locale";

const WORDS = {
  ko: { idle: "사진을 끌어 놓거나", over: "놓으면 받습니다", choose: "사진 고르기", none: "받은 파일 없음", got: "받은 파일: ", times: "번" },
  en: { idle: "Drag photos here or", over: "Drop to take them", choose: "Choose photos", none: "No file received", got: "Received: ", times: " time(s)" },
};

export default defineSpec({
  name: "FileDrop",
  blurb: { ko: "끌어 놓은 파일만 받는 부품이고 FileTrigger의 짝입니다. Droppable 위에 서서 놓은 것에서 파일을 골라 accept로 거르고, onFiles가 File의 진짜 배열을 한 번 받습니다. multiple이 없으면 첫 파일 하나만 건넵니다. 파일을 싣지 않은 드래그에는 켜지지 않고, accept가 MIME type뿐이면 맞지 않는 파일도 놓기 전에 거절합니다. 아무것도 칠하지 않으므로 점선과 켜진 테두리는 앱의 stylesheet가 data-drop-target에 겁니다.", en: "A part that receives only dropped files, the twin of FileTrigger. It stands on Droppable, picks the files out of what was dropped, filters them by accept, and onFiles receives a real array of File once. Without multiple only the first file is handed over. It does not light for a drag that carries no file, and when accept is only MIME types a file that cannot match is refused before the drop too. It paints nothing, so the dashes and the lit edge are the app's stylesheet on data-drop-target." },
  controls: [
    enumControl<FileDropProps, "accept">("accept", sample(["image/*", ".json", ".gcode,.g,.gco", "image/png,image/jpeg"], "accept is open text; these are a photo zone, a project file, the printer console's G-code and a list of two MIME types"), { initial: "image/*", required: true }),
    boolControl<FileDropProps, "multiple">("multiple", false),
    boolControl<FileDropProps, "disabled">("disabled", false),
  ],
  defaults: { multiple: false, disabled: false },
  omitted: {
    onFiles: "a function; a select cannot hold one",
    onReject: "a function; a select cannot hold one",
    onDrop: "a function; a select cannot hold one",
    children: "the sample's own content, written in the sample's words",
    as: "the element the sample stands on; the sample draws the one element it is about",
  },
  useHarness: () => {
    const [names, setNames] = useState<string[]>([]);
    const [times, setTimes] = useState(0);
    return { names, times, take: (files: File[]) => { setNames(files.map((file) => file.name)); setTimes((count) => count + 1); } };
  },
  subject: (state, harness, locale) => {
    const w = inLocale(WORDS, locale);
    return (
      <FileDrop
        className={dropTarget}
        accept={pick<string>(state, "accept")}
        multiple={flag(state, "multiple")}
        disabled={flag(state, "disabled")}
        onFiles={named("addFiles", harness.take)}
      >
        {named(`({ isDropTarget }) => (<Stack gap="sm" align="center"><Text>{isDropTarget ? "${w.over}" : "${w.idle}"}</Text><Button as={FileTrigger} onFiles={addFiles}>${w.choose}</Button></Stack>)`, ({ isDropTarget }: { isDropTarget: boolean }) => (
          <Stack gap="sm" align="center">
            <Text>{isDropTarget ? w.over : w.idle}</Text>
            <Button as={FileTrigger} accept={pick<string>(state, "accept")} multiple={flag(state, "multiple")} disabled={flag(state, "disabled")} onFiles={named("addFiles", harness.take)}>
              {glyph.file}
              {w.choose}
            </Button>
          </Stack>
        ))}
      </FileDrop>
    );
  },
  Stage: ({ subject, harness }) => {
    const w = useWords(WORDS);
    return (
      <Stack gap="md" width="full">
        {subject}
        <Text as="output" variant="caption" ink="secondary" aria-live="polite">{harness.names.length === 0 ? w.none : `${w.got}${harness.names.join(", ")} (${harness.times}${w.times})`}</Text>
      </Stack>
    );
  },
});
