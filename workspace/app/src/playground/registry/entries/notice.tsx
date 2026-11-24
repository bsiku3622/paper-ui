import { Box, Button, Notice, Surface, type NoticeProps } from "@studio-baeks/paper-ui";

import { glyph } from "../demo";
import { boolControl, defineSpec, enumControl, flag, local, pick, textControl, vocab, words } from "../schema";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { title: "동기화", body: "원격 사본이 바뀌었습니다.", action: "다시 시도" },
  en: { title: "Sync", body: "The remote copy changed.", action: "Try again" },
};

export default defineSpec({
  name: "Notice",
  blurb: {
    ko: "한 줄 안내입니다. tone이 Paint의 accent이고 soft 면에 앉으며, 중립은 sunken 위의 muted입니다. 그림자와 선은 없습니다. error는 role alert, 나머지 상태 tone은 role status이고 중립과 live off는 role이 없습니다. 색만으로 뜻을 나르지 않도록 tone 낱말이 눈에 안 보이는 접두어로 먼저 읽히고, 그림은 보조 기술에서 숨습니다. icon은 tone의 그림이 기본이고, false는 없애며, 노드는 대신 놓습니다. action은 끝 칸이고 닫기와 자동 사라짐은 없습니다.",
    en: "One inline message. The tone is the Paint accent on a soft face, and neutral is muted on sunken. There is no shadow and no line. An error is role alert, the other status tones are role status, and neutral and live off have no role. So that colour is never the only carrier, the tone word is read first as a visually hidden prefix and the picture is hidden from assistive technology. icon is the tone's glyph by default, false removes it and a node replaces it. action is the end slot; there is no dismiss and no auto-hide.",
  },
  controls: [
    enumControl<NoticeProps, "tone">("tone", vocab("NOTICE_TONES")),
    textControl<NoticeProps, "title">("title", { ko: "동기화", en: "Sync" }),
    boolControl<NoticeProps, "icon">("icon", false, { example: { ko: "tone의 그림 대신 놓는 그림", en: "a picture in place of the tone's" }, type: "ReactNode | false", omitted: "false, which removes the icon, is written in code only" }),
    boolControl<NoticeProps, "action">("action", true, { example: { ko: "끝의 버튼", en: "a button at the end" }, type: "ReactNode" }),
    enumControl<NoticeProps, "live">("live", local<NoticeProps, "live">()(["auto", "off"], "Notice's own union: whether the tone gives the region a live role")),
  ],
  defaults: { tone: "neutral", live: "auto" },
  omitted: {
    children: "the sample's own content, written in the sample's words",
    toneLabel: "text of the tone's name for a screen reader, which the locale's messages give",
  },
  sheet: { matrix: { rows: "tone", columns: "action" }, strips: [{ key: "icon" }, { key: "live" }] },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    return (
      <Notice
        tone={pick<NonNullable<NoticeProps["tone"]>>(state, "tone")}
        title={words(state, "title")}
        icon={flag(state, "icon") ? glyph.clock : undefined}
        action={flag(state, "action") ? <Button size="xs" variant="ghost" shape="rounded">{w.action}</Button> : undefined}
        live={pick<NonNullable<NoticeProps["live"]>>(state, "live")}
      >
        {w.body}
      </Notice>
    );
  },
  Stage: ({ subject }) => (
    <Surface fill="canvas" radius="md" padding="lg" width="full">
      <Box width="full">{subject}</Box>
    </Surface>
  ),
});
