import { useState } from "react";

import { Toolbar, type ToolbarButtonProps, type ToolbarProps } from "@studio-baeks/paper-ui";

import { glyph } from "../demo";
import { named } from "../jsx";
import { boolControl, defineSpec, enumControl, flag, pick, vocab } from "../schema";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { label: "서식", history: "기록", text: "글자", undo: "실행 취소", redo: "다시 실행", bold: "굵게", italic: "기울임", list: "목록" },
  en: { label: "Formatting", history: "History", text: "Text", undo: "Undo", redo: "Redo", bold: "Bold", italic: "Italic", list: "List" },
};


export default defineSpec({
  name: "Toolbar",
  blurb: {
    ko: "모양이 같은 버튼을 묶음으로 늘어놓은 줄입니다. role이 toolbar이고 Tab 정지가 하나라서, 스무 개가 있어도 Tab 한 번으로 지나가고 안에서는 방향키(세로면 위아래)와 Home · End로 움직입니다. 비활성 버튼은 방향키 순서에서도 빠집니다. Toolbar.Button은 rounded ghost 버튼이고 크기는 Toolbar의 size를 따르며, selected를 주면 aria-pressed가 달리고 고른 모습(framed와 같은 모습)이 됩니다. 글자 없이 icon만 주면 아이콘 버튼이라 aria-label이 필요합니다. 묶음은 Toolbar.Group(role=group, 이름은 aria-label), 묶음 사이의 선은 Toolbar.Divider입니다.",
    en: "A row of same-looking buttons set out in groups. Its role is toolbar and it has one Tab stop, so twenty buttons cost one Tab; inside, the arrow keys (up and down when vertical), Home and End move. A disabled button leaves the arrow order too. Toolbar.Button is a rounded ghost button sized by the Toolbar's size; with selected it carries aria-pressed and the chosen look (the look of framed). With an icon and no text it is an icon button and needs an aria-label. A group is Toolbar.Group (role=group, named by aria-label), and the line between groups is Toolbar.Divider.",
  },
  controls: [
    enumControl<ToolbarProps, "orientation">("orientation", vocab("ORIENTATIONS")),
    enumControl<ToolbarProps, "size">("size", vocab("CONTROL_SIZES")),
    boolControl<ToolbarButtonProps, "disabled">("disabled", false, { target: "Toolbar.Button" }),
  ],
  defaults: { orientation: "horizontal", size: "sm" },
  omitted: {
    children: "the sample's own content, written in the sample's words",
    "aria-label": "the accessible name, written in the sample's words",
    dir: "the direction the toolbar inherits from the page",
    accent: "a Button face axis, chosen on the Button page",
    shadow: "a Button face axis, chosen on the Button page",
    strong: "a Button face axis, chosen on the Button page",
    fill: "a Button face axis, chosen on the Button page",
    fontSize: "a Button face axis, chosen on the Button page",
    shape: "a Button face axis, chosen on the Button page",
    gap: "a Button face axis, chosen on the Button page",
    justify: "a Button face axis, chosen on the Button page",
    align: "a Button face axis, chosen on the Button page",
    variant: "a Button face axis, chosen on the Button page",
    selected: "the sample's bold and italic buttons carry it from their own state",
    icon: "a slot the sample fills with its own content",
  },
  sheet: { strips: [{ key: "size" }, { key: "orientation" }] },
  useHarness: () => {
    const [bold, setBold] = useState(true);
    const [italic, setItalic] = useState(false);
    return { bold, setBold, italic, setItalic };
  },
  subject: (state, { bold, setBold, italic, setItalic }, locale) => {
    const w = inLocale(WORDS, locale);
    return (
      <Toolbar aria-label={w.label} orientation={pick<NonNullable<ToolbarProps["orientation"]>>(state, "orientation")} size={pick<NonNullable<ToolbarProps["size"]>>(state, "size")}>
        <Toolbar.Group aria-label={w.history}>
          <Toolbar.Button icon={glyph.undo} aria-label={w.undo} disabled={flag(state, "disabled")} />
          <Toolbar.Button icon={glyph.redo} aria-label={w.redo} />
        </Toolbar.Group>
        <Toolbar.Divider />
        <Toolbar.Group aria-label={w.text}>
          <Toolbar.Button icon={glyph.bold} aria-label={w.bold} selected={bold} onClick={named("() => setBold(!bold)", () => setBold(!bold))} />
          <Toolbar.Button icon={glyph.italic} aria-label={w.italic} selected={italic} onClick={named("() => setItalic(!italic)", () => setItalic(!italic))} />
        </Toolbar.Group>
        <Toolbar.Divider />
        <Toolbar.Button icon={glyph.list}>{w.list}</Toolbar.Button>
      </Toolbar>
    );
  },
});
