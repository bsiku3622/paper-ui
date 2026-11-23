import { Box, Button, EmptyState, Surface, type EmptyStateProps } from "@studio-baeks/paper-ui";

import { glyph } from "../demo";
import { boolControl, defineSpec, enumControl, flag, local, pick, textControl, vocab, words } from "../schema";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { action: "새로 만들기" },
  en: { action: "Create one" },
};

export default defineSpec({
  name: "EmptyState",
  blurb: {
    ko: "비어 있을 때 보여 주는 안내입니다. 그림, 제목, 설명, 행동 하나가 가운데에 모이고 면 · 선 · 그림자는 없습니다. 크기는 둘뿐입니다. md는 위아래 xl 여백에 subheading 제목이고, sm은 패널 몸통이나 표 셀 안에 한 줄로 들어가는 caption입니다. 글자는 어느 크기에서도 tertiary가 아닙니다. role도 live 영역도 없으며, 제목은 기본으로 p라 제목 단계를 새로 만들지 않고 titleAs로 고릅니다. 검색 끝에 비는 목록을 알리는 일은 앱이 role status나 announce()로 합니다.",
    en: "What to show when there is nothing. An icon, a title, a description and one action gather in the centre, with no face, line or shadow. There are only two sizes. md has xl padding above and below and a subheading title; sm is a caption that fits on one line inside a panel body or a table cell. The text is never tertiary at either size. It has no role and no live region, and the title is a p by default so it mints no heading level; titleAs picks one. Announcing a list that emptied after a search is the app's job, with role status or announce().",
  },
  controls: [
    textControl<EmptyStateProps, "title">("title", { ko: "아직 없습니다", en: "Nothing here yet" }),
    textControl<EmptyStateProps, "description">("description", { ko: "만들면 여기에 나타납니다.", en: "Anything you create shows up here." }),
    boolControl<EmptyStateProps, "icon">("icon", true, { example: { ko: "제목 위의 그림", en: "a picture above the title" }, type: "ReactNode" }),
    boolControl<EmptyStateProps, "action">("action", true, { example: { ko: "맨 아래의 버튼", en: "a button at the bottom" }, type: "ReactNode" }),
    enumControl<EmptyStateProps, "size">("size", vocab("EMPTY_STATE_SIZES")),
    enumControl<EmptyStateProps, "titleAs">("titleAs", local<EmptyStateProps, "titleAs">()(["h2", "h3", "h4", "h5", "h6", "p", "div"], "EmptyState's own union: the element the title is, a heading level or a plain block")),
  ],
  defaults: { size: "md", titleAs: "p" },
  sheet: { matrix: { rows: "size", columns: "action" }, strips: [{ key: "icon" }, { key: "titleAs" }] },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    return (
      <EmptyState
        title={words(state, "title")}
        description={words(state, "description") || undefined}
        icon={flag(state, "icon") ? glyph.file : undefined}
        action={flag(state, "action") ? <Button size="sm" shape="rounded">{w.action}</Button> : undefined}
        size={pick<NonNullable<EmptyStateProps["size"]>>(state, "size")}
        titleAs={pick<NonNullable<EmptyStateProps["titleAs"]>>(state, "titleAs")}
      />
    );
  },
  Stage: ({ subject }) => (
    <Surface fill="canvas" radius="md" padding="lg" width="full">
      <Box width="full">{subject}</Box>
    </Surface>
  ),
});
