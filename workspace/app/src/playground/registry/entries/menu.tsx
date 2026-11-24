import { useState } from "react";

import { Button, Menu, type MenuContentProps } from "@studio-baeks/paper-ui";

import { named } from "../jsx";
import { defineSpec, enumControl, local, pick } from "../schema";
import { pick as inLocale } from "../../../site/locale";
import { glyph } from "../demo";

const WORDS = {
  ko: { open: "작업", label: "파일 작업", file: "파일", rename: "이름 바꾸기", copy: "복사", hint: "⌘C", archive: "보관", notifications: "알림 받기", delete: "삭제" },
  en: { open: "Actions", label: "File actions", file: "File", rename: "Rename", copy: "Copy", hint: "⌘C", archive: "Archive", notifications: "Notifications", delete: "Delete" },
};

const WHY = "Menu.Content renders nothing until the menu opens, so a closed render has no markup for it";

export default defineSpec({
  name: "Menu",
  blurb: {
    ko: "버튼이 여는 행동 목록입니다. Floating의 popover 위에 서서 role이 menu이고 이름은 여는 버튼(또는 aria-label)이 줍니다. 항목은 Menu.Item(menuitem, icon · hint · onSelect · danger · disabled), 켜고 끄는 항목은 Menu.CheckItem(menuitemcheckbox, aria-checked), 묶음 이름은 Menu.Heading, 선은 Menu.Divider입니다. 열면 첫 항목에 포커스가 가고(위쪽 화살표로 열면 마지막 항목), 위아래 · Home · End로 움직이고 글자를 치면 그 글자로 시작하는 항목으로 갑니다. 비활성 항목은 포커스 순서에서 빠집니다. 항목을 고르면 onSelect가 불리고 닫히지만 CheckItem은 열린 채 남습니다. Escape는 닫고 포커스를 여는 버튼에 돌려주며, 포커스가 메뉴 밖으로 나가면(Tab) 닫힙니다. 하위 메뉴, items 배열, 오른쪽 클릭 메뉴는 없습니다. 여는 버튼은 Atom에 as로 건넵니다.",
    en: "A list of actions that a button opens. It stands on Floating's popover with role menu, named by the button that opens it (or by aria-label). An item is Menu.Item (menuitem; icon, hint, onSelect, danger, disabled), a toggle is Menu.CheckItem (menuitemcheckbox, aria-checked), a group's name is Menu.Heading and a line is Menu.Divider. Opening puts focus on the first item (the last one when opened with the up arrow); up, down, Home and End move, and typing goes to the item that starts with the letters. A disabled item leaves the focus order. Choosing an item calls onSelect and closes, but a CheckItem stays open. Escape closes and returns focus to the opening button, and focus leaving the menu (Tab) closes it. There are no submenus, no items array and no context menus. The opening button is given to an Atom with as.",
  },
  controls: [
    enumControl<MenuContentProps, "placement">("placement", local<MenuContentProps, "placement">()(["bottom start", "bottom end", "top start", "top end"], "Menu's own four places: below or above its button, aligned to either edge"), { target: "Menu.Content", behaviorOnly: WHY }),
  ],
  defaults: { placement: "bottom start" },
  omitted: {
    open: "state of the root, opened by the sample's own button",
    defaultOpen: "the sample starts closed so a closed render shows its button",
    onOpenChange: "a function; a select cannot hold one",
    children: "the sample's own content, written in the sample's words",
  },
  useHarness: () => {
    const [notify, setNotify] = useState(true);
    return { notify, setNotify };
  },
  subject: (state, { notify, setNotify }, locale) => {
    const w = inLocale(WORDS, locale);
    return (
      <Menu>
        <Button as={Menu.Trigger} variant="hairline">{w.open}</Button>
        <Menu.Content aria-label={w.label} placement={pick<NonNullable<MenuContentProps["placement"]>>(state, "placement")}>
          <Menu.Heading>{w.file}</Menu.Heading>
          <Menu.Item icon={glyph.file} onSelect={named("rename", () => undefined)}>{w.rename}</Menu.Item>
          <Menu.Item icon={glyph.list} hint={w.hint} onSelect={named("copy", () => undefined)}>{w.copy}</Menu.Item>
          <Menu.Item icon={glyph.upload} disabled>{w.archive}</Menu.Item>
          <Menu.CheckItem checked={notify} onCheckedChange={named("setNotify", setNotify)}>{w.notifications}</Menu.CheckItem>
          <Menu.Divider />
          <Menu.Item icon={glyph.trash} danger onSelect={named("remove", () => undefined)}>{w.delete}</Menu.Item>
        </Menu.Content>
      </Menu>
    );
  },
});
