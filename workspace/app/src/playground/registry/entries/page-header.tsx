import { Box, Button, PageHeader, Surface, type PageHeaderProps } from "@studio-baeks/paper-ui";

import { boolControl, defineSpec, enumControl, flag, local, pick, textControl, vocab, words } from "../schema";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { title: "모아 둔 글", description: "지금까지 모아 둔 글을 한 곳에서 봅니다.", eyebrow: "보관함", meta: "오늘 갱신", back: "홈", export: "내보내기", create: "새로 만들기" },
  en: { title: "Saved writing", description: "Everything you have saved so far, in one place.", eyebrow: "Library", meta: "Updated today", back: "Home", export: "Export", create: "New" },
};

export default defineSpec({
  name: "PageHeader",
  blurb: {
    ko: "화면의 머리입니다. 되돌아가기 · 윗줄 · 제목 · 한 줄 설명 · 메타 줄을 왼쪽 덩어리로, 화면 전체의 행동을 끝에 놓고, md 이하에서는 행동이 덩어리 아래로 내려옵니다. level이 page면 제목이 title 역할의 첫째 단계 제목, section이면 heading 역할의 둘째 단계 제목이고, 제목 요소는 titleAs가 따로 정해 시각 크기와 문서 개요가 갈립니다. 설명 · 윗줄 · 메타는 secondary 글자이고 자기 색이나 그림자는 없습니다. back은 앱의 링크를 받는 칸입니다. Panel의 머리는 면 안에, section 머리는 바탕 위에 앉습니다.",
    en: "The head of a screen. Back, eyebrow, title, one-line description and meta row make the left block, the page's actions sit at the end, and at md and below the actions drop beneath the block. At level page the title is a first-level heading in the title role, at section a second-level heading in the heading role, and titleAs chooses the element on its own, so the visual size and the document outline part. The description, eyebrow and meta are secondary text, and the part has no colour or shadow of its own. back is the slot for the app's link. A Panel's head sits inside a face, a section head on the ground.",
  },
  controls: [
    textControl<PageHeaderProps, "title">("title", { ko: "모아 둔 글", en: "Saved writing" }),
    textControl<PageHeaderProps, "description">("description", { ko: "지금까지 모아 둔 글을 한 곳에서 봅니다.", en: "Everything you have saved so far, in one place." }),
    boolControl<PageHeaderProps, "eyebrow">("eyebrow", false, { example: { ko: "제목 위의 한 줄", en: "a line above the title" }, type: "ReactNode" }),
    boolControl<PageHeaderProps, "meta">("meta", false, { example: { ko: "설명 아래 줄", en: "a row under the description" }, type: "ReactNode" }),
    boolControl<PageHeaderProps, "actions">("actions", true, { example: { ko: "끝의 버튼들", en: "buttons at the end" }, type: "ReactNode" }),
    boolControl<PageHeaderProps, "back">("back", false, { example: { ko: "맨 위의 되돌아가기", en: "a back button on top" }, type: "ReactNode" }),
    enumControl<PageHeaderProps, "level">("level", vocab("HEADER_LEVELS")),
    enumControl<PageHeaderProps, "titleAs">("titleAs", local<PageHeaderProps, "titleAs">()(["h1", "h2", "h3", "h4", "h5", "h6", "p", "div"], "PageHeader's own union: the element of the title, apart from the level"), { derived: "h1 for the page level, h2 for the section level" }),
  ],
  defaults: { level: "page" },
  sheet: { strips: [{ key: "level" }, { key: "actions" }, { key: "eyebrow" }, { key: "meta" }, { key: "back" }] },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    const description = words(state, "description");
    return (
      <PageHeader
        level={pick<NonNullable<PageHeaderProps["level"]>>(state, "level")}
        titleAs={pick<NonNullable<PageHeaderProps["titleAs"]>>(state, "titleAs")}
        title={words(state, "title")}
        description={description === "" ? undefined : description}
        eyebrow={flag(state, "eyebrow") ? w.eyebrow : undefined}
        meta={flag(state, "meta") ? <span>{w.meta}</span> : undefined}
        back={flag(state, "back") ? <Button variant="ghost" size="xs" shape="rounded">{w.back}</Button> : undefined}
        actions={flag(state, "actions") ? (
          <>
            <Button variant="hairline" shape="rounded">{w.export}</Button>
            <Button shape="rounded">{w.create}</Button>
          </>
        ) : undefined}
      />
    );
  },
  Stage: ({ subject }) => (
    <Surface fill="canvas" radius="md" padding="lg" width="full">
      <Box width="full">{subject}</Box>
    </Surface>
  ),
});
