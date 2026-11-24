import { Badge, Box, Button, Panel, Stack, Surface, Table, Text, type PanelProps } from "@studio-baeks/paper-ui";
import { LINE_SIDES, type LineSide } from "@studio-baeks/paper-ui/tokens";

import { glyph } from "../demo";
import { boolControl, defineSpec, enumControl, flag, local, pick, sample, textControl, words } from "../schema";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { title: "온도", presets: "프리셋", name: "이름", state: "상태", current: "현재", target: "목표", hotend: "핫엔드", bed: "베드", heating: "가열 중", off: "꺼짐", body: "패널의 몸통은 제목 줄과 같은 안쪽 여백을 두르고, 자식 사이는 lg만큼 벌어집니다.", second: "표처럼 끝에서 끝까지 가는 내용에는 flush를 줍니다." },
  en: { title: "Temperatures", presets: "Presets", name: "Name", state: "State", current: "Current", target: "Target", hotend: "Hotend", bed: "Bed", heating: "Heating", off: "Off", body: "The body has the header's inner padding, and its children stand lg apart.", second: "Give flush to content that runs edge to edge, such as a table." },
};

export default defineSpec({
  name: "Panel",
  blurb: {
    ko: "제목 줄과 몸통을 가진 카드입니다. 바탕 위의 첫 면이라 raised 면에 md 모서리로 서고, shadow와 border는 Surface로 그대로 건넵니다(다크에서는 면만으로 서므로 기본은 둘 다 없음). 제목은 패널의 이름이 되는 section의 제목이고 titleAs로 요소를 고릅니다. icon은 제목 앞, actions는 줄 끝에 앉고, 제목도 actions도 없으면 제목 줄이 없습니다. collapsible은 Sidebar.Group과 같은 접기 버튼(xs ghost, aria-expanded, aria-controls)을 줄 끝에 붙이고 open · defaultOpen · onOpenChange로 제어합니다. 접은 상태를 기억하는 일은 앱의 몫입니다. flush는 몸통의 여백을 없애고, 그 안의 Table은 inset 없이도 첫 칸의 글자가 제목에 맞습니다.",
    en: "A card with a header bar and a body. As the first surface on the ground it stands as a raised face with md corners, and shadow and border go to the Surface as they are (both off by default, since a dark surface stands by its face alone). The title names the section and titleAs picks its element. icon sits before the title and actions at the end of the bar; with neither a title nor actions there is no header. collapsible adds the same fold button as Sidebar.Group (xs ghost, aria-expanded, aria-controls) at the end of the bar, controlled by open, defaultOpen and onOpenChange; remembering the folded state is the app's job. flush takes the body's padding away, and a Table inside lines the text of its first cell up with the title without an inset.",
  },
  controls: [
    textControl<PanelProps, "title">("title", { ko: "온도", en: "Temperatures" }),
    enumControl<PanelProps, "titleAs">("titleAs", local<PanelProps, "titleAs">()(["h2", "h3", "h4", "h5", "h6", "p", "div"], "Panel's own union: the element the title is, a heading level or a plain block")),
    boolControl<PanelProps, "icon">("icon", true, { example: { ko: "제목 앞 그림", en: "a picture before the title" }, type: "ReactNode" }),
    boolControl<PanelProps, "actions">("actions", true, { example: { ko: "줄 끝의 버튼", en: "a button at the end" }, type: "ReactNode" }),
    boolControl<PanelProps, "collapsible">("collapsible", true),
    boolControl<PanelProps, "flush">("flush", true),
    boolControl<PanelProps, "shadow">("shadow"),
    enumControl<{ border: LineSide | "true" }, "border">("border", sample(["true", ...LINE_SIDES], "border takes true for the whole way round, or one of the line's sides")),
  ],
  defaults: { titleAs: "h2" },
  omitted: {
    children: "the sample's own content, written in the sample's words",
    open: "state the sample drives itself as it is used, not a value to choose",
    defaultOpen: "the sample states it through its own control",
    onOpenChange: "a function; a select cannot hold one",
  },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    const flush = flag(state, "flush");
    return (
      <Panel
        title={words(state, "title") || undefined}
        titleAs={pick<NonNullable<PanelProps["titleAs"]>>(state, "titleAs")}
        icon={flag(state, "icon") ? glyph.thermometer : undefined}
        actions={flag(state, "actions") ? <Button size="sm" variant="ghost">{w.presets}</Button> : undefined}
        {...(flag(state, "collapsible") ? { collapsible: true as const } : {})}
        flush={flush}
        shadow={flag(state, "shadow")}
        border={pick(state, "border") === "true" ? true : pick<LineSide>(state, "border")}
      >
        {flush ? (
          <Table aria-label={w.title}>
            <Table.Head>
              <Table.Row>
                <Table.Header>{w.name}</Table.Header>
                <Table.Header>{w.state}</Table.Header>
                <Table.Header numeric>{w.current}</Table.Header>
                <Table.Header numeric>{w.target}</Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              <Table.Row>
                <Table.Header scope="row">{w.hotend}</Table.Header>
                <Table.Cell><Badge size="xs" accent="info" dot>{w.heating}</Badge></Table.Cell>
                <Table.Cell numeric>215.4°C</Table.Cell>
                <Table.Cell numeric>215°C</Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Header scope="row">{w.bed}</Table.Header>
                <Table.Cell>{w.off}</Table.Cell>
                <Table.Cell numeric>24.1°C</Table.Cell>
                <Table.Cell numeric>0°C</Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
        ) : (
          <Stack gap="sm">
            <Text>{w.body}</Text>
            <Text ink="secondary">{w.second}</Text>
          </Stack>
        )}
      </Panel>
    );
  },
  Stage: ({ subject }) => (
    <Surface fill="canvas" radius="md" padding="lg" width="full">
      <Box width="full">{subject}</Box>
    </Surface>
  ),
});
