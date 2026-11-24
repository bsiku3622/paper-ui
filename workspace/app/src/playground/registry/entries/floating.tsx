import { useRef } from "react";

import { Button, Field, FormField, Floating, Stack, Surface, Text, type FloatingContentProps, type FloatingPopoverProps, type FloatingPresentation } from "@studio-baeks/paper-ui";

import { named } from "../jsx";
import { boolControl, defineSpec, enumControl, flag, local, pick, subset } from "../schema";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { open: "설정 열기", settings: "설정", nameLabel: "표시 이름", nameHint: "화면에 표시할 이름입니다.", openConfirm: "확인 창 열기", nested: "중첩 확인", inner: "안쪽 창부터 닫힙니다.", closeConfirm: "확인 창 닫기", close: "설정 닫기", rename: "이름 바꾸기", copy: "복사", hint: "설정을 엽니다" },
  en: { open: "Open settings", settings: "Settings", nameLabel: "Display name", nameHint: "The name shown on screen.", openConfirm: "Open confirmation", nested: "Nested confirmation", inner: "The inner window closes first.", closeConfirm: "Close confirmation", close: "Close settings", rename: "Rename", copy: "Copy", hint: "Opens the settings" },
};

const PLACEMENTS = ["top", "top start", "top end", "bottom", "bottom start", "bottom end", "start", "start top", "start bottom", "end", "end top", "end bottom"] as const;
const GAPS = subset("SPACES", ["xs", "sm", "md", "lg"], "xl and above are page distances, too wide a gap between an anchor and its panel", ["none"]);

const panel = { as: Surface, fill: "raised", border: true, radius: "md", padding: "lg", width: "md", maxWidth: "full" } as const;

export default defineSpec({
  name: "Floating",
  blurb: { ko: "Trigger·Content·Close로 열린 상태, Portal, 배치, 중첩 닫기와 focus 복원을 연결합니다. Trigger·Close는 onClick을 받는 native button이고, Trigger는 클릭에 스스로 focus를 가져옵니다. presentation이 modal이면 배경 조작과 스크롤을 차단하고, popover이면 anchorRef나 Trigger 곁에 서고, placement로 어느 쪽 어느 정렬에 설지, offset과 crossOffset으로 얼마나 띄우고 밀지(gap 단계), flip으로 자리가 모자랄 때 반대쪽으로 넘길지 고릅니다. Escape는 keyboardDismissDisabled로, 포커스가 나가면 닫는 동작은 closeOnBlur로 정합니다. 위치와 elevation(z와 그림자), 열고 닫는 움직임과 닫는 방식을 맡고 면·테두리·모서리는 호출자의 className이 정합니다. role이 menu · tooltip일 때의 예시는 역할만 보여 주며, 방향 키 이동은 Menu 부품이, 가리킬 때 열기와 Escape는 Tooltip 부품이 맡습니다. tooltip은 이름이 필요 없고 포커스를 가져가지 않습니다.", en: "Connects the open state, Portal, placement, nested closing and focus restoration through Trigger, Content and Close. Trigger and Close are native buttons that take onClick, and Trigger takes focus itself on click. With presentation modal it blocks background interaction and scrolling; popover stands by anchorRef or the Trigger, with placement choosing the side and alignment, offset and crossOffset how far to hold off and slide (gap steps), and flip whether it turns to the other side when there is no room. keyboardDismissDisabled turns Escape off and closeOnBlur closes the panel when focus leaves it. It owns position and elevation (z and shadow), the motion of opening and closing, and how it is dismissed; face, border and corners are the caller's className. The sample with roles menu and tooltip only show the role; the arrow-key movement comes from the Menu part, and opening on pointing and Escape come from the Tooltip part. A tooltip needs no name and takes no focus." },
  controls: [
    enumControl<FloatingContentProps, "presentation">("presentation", local<FloatingContentProps, "presentation">()(["popover", "modal"], "Floating.Content's own two ways to stand: beside its anchor, or over a scrim"), { target: "Floating.Content", behaviorOnly: "Floating renders nothing until it opens, so a closed render has no markup for it" }),
    enumControl<FloatingContentProps, "role">("role", local<FloatingContentProps, "role">()(["dialog", "alertdialog", "listbox", "menu", "tooltip"], "Floating.Content's five roles: the two dialogs, the list of a control that keeps focus, the list of actions, and the text that describes a trigger"), { target: "Floating.Content", behaviorOnly: "Floating renders nothing until it opens, so a closed render has no markup for it" }),
    boolControl<FloatingContentProps, "dismissable">("dismissable", true, { target: "Floating.Content", behaviorOnly: "dismissal happens after the panel opens" }),
    boolControl<FloatingContentProps, "keyboardDismissDisabled">("keyboardDismissDisabled", false, { target: "Floating.Content", behaviorOnly: "Escape is pressed after the panel opens" }),
    boolControl<FloatingContentProps, "closeOnBlur">("closeOnBlur", false, { target: "Floating.Content", behaviorOnly: "focus leaves the panel after it opens" }),
    enumControl<FloatingPopoverProps, "placement">("placement", local<FloatingPopoverProps, "placement">()(PLACEMENTS, "Floating's own twelve places around an anchor, each a side with an optional alignment"), { target: "Floating.Content", behaviorOnly: "the place is where the open panel stands against its anchor" }),
    enumControl<FloatingPopoverProps, "offset">("offset", GAPS, { target: "Floating.Content", behaviorOnly: "the gap is the distance of the open panel from its anchor" }),
    enumControl<FloatingPopoverProps, "crossOffset">("crossOffset", GAPS, { target: "Floating.Content", behaviorOnly: "the shift is the open panel's slide along its anchor's edge" }),
    boolControl<FloatingPopoverProps, "flip">("flip", true, { target: "Floating.Content", behaviorOnly: "the panel flips to the other side only when the open panel meets the edge of the screen" }),
  ],
  defaults: { role: "dialog", presentation: "popover", dismissable: true, keyboardDismissDisabled: false, closeOnBlur: false, placement: "bottom start", offset: "sm", crossOffset: "none", flip: true },
  omitted: {
    open: "state of the root; the entry's own Trigger and Close drive it",
    defaultOpen: "state of the root; the panel starts closed so a closed render shows the Trigger",
    onOpenChange: "callback with nothing on the page to receive it",
    children: "the panel's content is the sample itself",
    id: "typed never; the Floating gives the panel its id",
    as: "the panel is the one div; the Trigger and Close take their element from the Atom handed to as",
    autoFocus: "moving focus on open is already shown by initialFocusRef, and a switch would only turn the title's focus off",
    restoreFocus: "returning focus to the Trigger is the contract the sample shows by closing it",
    initialFocusRef: "a ref to a node of the sample, which a select cannot name",
    closeOnInteractOutside: "a function of the pressed element",
    portalContainer: "an element outside the sample",
    anchorRef: "a ref to an element outside the sample; the Trigger is the anchor",
    fitAnchor: "the sample's panel has its own width, so matching the Trigger's width would hide the Trigger's own sizing",
    underlayClassName: "a class for a modal's scrim, which a sample has no stylesheet to give",
  },
  useHarness: () => ({ title: useRef<HTMLHeadingElement>(null) }),
  subject: (state, { title }, locale) => {
    const w = inLocale(WORDS, locale);
    const standing = pick<FloatingPresentation>(state, "presentation") === "modal"
      ? { presentation: "modal" as const }
      : {
          placement: pick<NonNullable<FloatingPopoverProps["placement"]>>(state, "placement"),
          offset: pick<NonNullable<FloatingPopoverProps["offset"]>>(state, "offset"),
          crossOffset: pick<NonNullable<FloatingPopoverProps["crossOffset"]>>(state, "crossOffset"),
          flip: flag(state, "flip"),
        };
    const role = pick<NonNullable<FloatingContentProps["role"]>>(state, "role");
    return (
      <Floating>
        <Button as={Floating.Trigger} variant="hairline">{w.open}</Button>
        <Floating.Content {...panel} role={role} aria-label={w.settings} {...standing} dismissable={flag(state, "dismissable")} keyboardDismissDisabled={flag(state, "keyboardDismissDisabled")} closeOnBlur={flag(state, "closeOnBlur")} initialFocusRef={named("titleRef", title)}>
          {role === "tooltip" ? <Text variant="caption">{w.hint}</Text> : role === "menu" ? (
            <Stack gap="xs">
              <Button as={Floating.Close} role="menuitem" variant="ghost" justify="start">{w.rename}</Button>
              <Button as={Floating.Close} role="menuitem" variant="ghost" justify="start">{w.copy}</Button>
            </Stack>
          ) : <Stack gap="md">
            <Text as="h2" variant="heading" ref={named("titleRef", title)} tabIndex={-1}>{w.settings}</Text>
            <FormField label={w.nameLabel} description={w.nameHint}>
              <Field />
            </FormField>
            <Floating>
              <Button as={Floating.Trigger} variant="hairline">{w.openConfirm}</Button>
              <Floating.Content {...panel} presentation="modal" aria-label={w.nested}>
                <Stack gap="md">
                  <Text>{w.inner}</Text>
                  <Button as={Floating.Close} variant="hairline">{w.closeConfirm}</Button>
                </Stack>
              </Floating.Content>
            </Floating>
            <Button as={Floating.Close} variant="hairline">{w.close}</Button>
          </Stack>}
        </Floating.Content>
      </Floating>
    );
  },
});
