import { Box, Pager, Surface, type PagerProps } from "@studio-baeks/paper-ui";

import { defineSpec, enumControl, pick, sample, subset, vocab } from "../schema";

type CountControls = { pages?: string; defaultPage?: string; siblings?: string; boundary?: string };

export default defineSpec({
  name: "Pager",
  blurb: {
    ko: "이전, 쪽 번호, 다음을 한 줄에 놓는 쪽 이동입니다. 번호 창은 자리 수가 고정이라 쪽을 넘겨도 폭이 변하지 않고, 멀리 떨어진 쪽은 줄임표로 접힙니다. 현재 쪽만 framed이고 aria-current를 달며, 양 끝에서는 이전이나 다음이 disabled로 남습니다. 번호마다 쪽 이름이 붙어 있고 nav 이름과 함께 언어 목록에서 옵니다. linkProps를 주면 번호가 진짜 링크가 되고, 값을 앱이 쥐려면 page와 onPageChange를 줍니다. defaultPage는 처음 서는 쪽만 고릅니다.",
    en: "Previous, the page numbers and next on one row. The window of numbers has a fixed count of slots, so the width does not change while paging, and far pages fold into an ellipsis. Only the current page is framed and carries aria-current, and at either end previous or next stays as a disabled control. Each number has a page name, and with the nav name it comes from the language catalog. Give linkProps and the numbers become real links; give page and onPageChange to hold the value in the app. defaultPage only picks the page it starts on.",
  },
  controls: [
    enumControl<CountControls, "pages">("pages", sample(["5", "12", "40", "200"] as const, "pages takes any whole number from one up"), { initial: "40", required: true }),
    enumControl<CountControls, "defaultPage">("defaultPage", sample(["1", "2", "6", "20", "40"] as const, "defaultPage takes any whole page of the list")),
    enumControl<CountControls, "siblings">("siblings", sample(["0", "1", "2", "3"] as const, "siblings takes any whole number from zero up")),
    enumControl<CountControls, "boundary">("boundary", sample(["1", "2", "3"] as const, "boundary takes any whole number from one up")),
    enumControl<PagerProps, "size">("size", subset("CONTROL_SIZES", ["xs", "sm", "md"], "a pager sits under a table or in a panel, where a control taller than md outgrows the row")),
    enumControl<PagerProps, "shape">("shape", vocab("CONTROL_SHAPES")),
  ],
  defaults: { defaultPage: 1, siblings: 1, boundary: 1, size: "sm", shape: "rounded" },
  omitted: {
    page: "state the sample drives itself as it is used, not a value to choose",
    onPageChange: "a function; a select cannot hold one",
    as: "the element the sample stands on; the sample draws the one element it is about",
    linkProps: "a function; a select cannot hold one",
    label: "an accessible name that the locale's messages give",
    previousLabel: "an accessible name that the locale's messages give",
    nextLabel: "an accessible name that the locale's messages give",
    pageLabel: "an accessible name that the locale's messages give",
  },
  sheet: { matrix: { rows: "size", columns: "shape" }, base: { pages: "3", siblings: "0" } },
  subject: (state) => {
    const page = pick(state, "defaultPage");
    const siblings = pick(state, "siblings");
    const boundary = pick(state, "boundary");
    return (
      <Pager
        key={`${page}-${pick(state, "pages")}`}
        pages={Number(pick(state, "pages"))}
        defaultPage={page === undefined ? undefined : Number(page)}
        siblings={siblings === undefined ? undefined : Number(siblings)}
        boundary={boundary === undefined ? undefined : Number(boundary)}
        size={pick<NonNullable<PagerProps["size"]>>(state, "size")}
        shape={pick<NonNullable<PagerProps["shape"]>>(state, "shape")}
      />
    );
  },
  Stage: ({ subject }) => (
    <Surface fill="canvas" radius="md" padding="lg" width="full">
      <Box width="full" overflowX="auto">{subject}</Box>
    </Surface>
  ),
});
