import { Tabs, Text, type TabsProps } from "@studio-baeks/paper-ui";

import { glyph } from "../demo";
import { defineSpec, enumControl, local, pick, vocab } from "../schema";
import { tabsStage } from "./examples.css";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { label: "프로젝트", overview: "개요", files: "파일", history: "기록", settings: "설정", overviewBody: "프로젝트의 요약이 여기에 놓입니다.", filesBody: "파일 목록이 여기에 놓입니다.", historyBody: "변경 기록이 여기에 놓입니다.", settingsBody: "프로젝트 설정이 여기에 놓입니다." },
  en: { label: "Project", overview: "Overview", files: "Files", history: "History", settings: "Settings", overviewBody: "A summary of the project stands here.", filesBody: "The list of files stands here.", historyBody: "The change history stands here.", settingsBody: "The project settings stand here." },
};

export default defineSpec({
  name: "Tabs",
  blurb: {
    ko: "탭 줄과 그 아래 패널입니다. 진짜 tablist라 탭마다 aria-selected와 aria-controls가 있고, 줄은 Tab 정지가 하나이며 방향키와 Home · End가 탭을 옮기되 disabled인 탭은 건너뜁니다. 패널은 선택된 것만 보이고 그 탭의 이름을 달고 있으며, 줄에서 Tab을 누르면 패널로 들어갑니다. activation은 automatic이면 포커스가 닿는 즉시 선택하고, manual이면 방향키는 포커스만 옮기고 Enter · Space가 선택합니다. underline은 SegmentControl의 underline과 같은 선과 막대가 미끄러지고, pill은 SegmentControl의 outline과 같은 틀에서 고른 탭만 고른 면을 입습니다. 지금 탭은 어느 쪽이든 검은 면이 아닙니다. 값을 앱이 쥐려면 value와 onValueChange를 줍니다.",
    en: "A row of tabs and the panels under it. It is a real tablist: each tab has aria-selected and aria-controls, the row is one Tab stop, and the arrow keys, Home and End move between tabs, skipping disabled ones. Only the selected panel shows, it is named by its tab, and Tab from the row goes into it. With activation automatic a tab is selected the moment focus reaches it; with manual the arrows only move focus and Enter or Space selects. underline slides the same rule along the same line as SegmentControl's underline, and pill is SegmentControl's outline frame in which only the chosen tab wears the chosen face. The current tab is never a black fill in either. Give value and onValueChange to hold the value in the app.",
  },
  controls: [
    enumControl<TabsProps, "variant">("variant", local<TabsProps, "variant">()(["underline", "pill"], "Tabs' own union: the underline look of SegmentControl, or its outline look without the check")),
    enumControl<TabsProps, "size">("size", vocab("CONTROL_SIZES")),
    enumControl<TabsProps, "activation">("activation", local<TabsProps, "activation">()(["automatic", "manual"], "Tabs' own union: whether focus selects, or only Enter and Space do")),
  ],
  defaults: { variant: "underline", size: "md", activation: "automatic" },
  omitted: {
    value: "state the sample drives itself as it is used, not a value to choose",
    defaultValue: "the sample starts at its first tab",
    onValueChange: "a function; a select cannot hold one",
  },
  sheet: { matrix: { rows: "variant", columns: "size" } },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    return (
      <Tabs
        defaultValue="overview"
        variant={pick<NonNullable<TabsProps["variant"]>>(state, "variant")}
        size={pick<NonNullable<TabsProps["size"]>>(state, "size")}
        activation={pick<NonNullable<TabsProps["activation"]>>(state, "activation")}
      >
        <Tabs.List aria-label={w.label}>
          <Tabs.Tab value="overview" icon={glyph.home}>{w.overview}</Tabs.Tab>
          <Tabs.Tab value="files" count={12}>{w.files}</Tabs.Tab>
          <Tabs.Tab value="history" disabled>{w.history}</Tabs.Tab>
          <Tabs.Tab value="settings">{w.settings}</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="overview"><Text>{w.overviewBody}</Text></Tabs.Panel>
        <Tabs.Panel value="files"><Text>{w.filesBody}</Text></Tabs.Panel>
        <Tabs.Panel value="history"><Text>{w.historyBody}</Text></Tabs.Panel>
        <Tabs.Panel value="settings"><Text>{w.settingsBody}</Text></Tabs.Panel>
      </Tabs>
    );
  },
  Stage: ({ subject }) => <div className={tabsStage}>{subject}</div>,
});
