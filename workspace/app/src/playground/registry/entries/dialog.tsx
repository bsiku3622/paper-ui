import { Button, Dialog, type DialogContentProps } from "@studio-baeks/paper-ui";

import { named } from "../jsx";
import { boolControl, defineSpec, enumControl, flag, local, pick, textControl, vocab, words } from "../schema";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { open: "삭제…", title: "benchy.gcode를 삭제할까요?", description: "되돌릴 수 없습니다.", cancel: "취소", delete: "삭제", close: "닫기" },
  en: { open: "Delete…", title: "Delete benchy.gcode?", description: "This cannot be undone.", cancel: "Cancel", delete: "Delete", close: "Close" },
};

const WHY = "Dialog.Content renders nothing until the dialog opens, so a closed render has no markup for it";

export default defineSpec({
  name: "Dialog",
  blurb: {
    ko: "제목이 있는 모달입니다. Floating의 modal 위에 서므로 scrim, 포커스 가두기와 돌려주기, Escape, 바깥 누르기, 스크롤 잠금, 들고 나는 움직임은 Floating의 것이고, Dialog는 면(raised, lg 모서리, xl 여백)과 title · description · 본문 · actions의 틀과 폭 세 단계(size)를 더합니다. title이 모달의 이름이고 description이 설명이며, role은 되돌릴 수 없는 확인에 alertdialog로 바꾸되 의미만 바꾸므로, 선택 없이 닫히면 안 되면 바깥 누르기를 끄는 dismissable={false}와 Escape를 끄는 keyboardDismissDisabled를 함께 줍니다. actions는 끝에 모이는 줄이거나(row) 한 줄씩 꽉 차게 쌓고(stack), closeButton은 제목 곁에 닫는 아이콘 버튼을 두고 그 이름은 closeLabel로 바꿉니다. 여는 버튼과 닫는 버튼은 Atom에 as로 건넵니다.",
    en: "A modal with a title. It stands on Floating's modal, so the scrim, containing and returning focus, Escape, outside press, scroll lock and the way it comes and goes are Floating's; Dialog adds the face (raised, lg corners, xl padding), the frame of title, description, body and actions, and three widths (size). title names the modal and description describes it; role becomes alertdialog for a confirmation that cannot be undone, which changes only the semantics, so add dismissable={false} (outside press) and keyboardDismissDisabled (Escape) when it must not close without a choice. actions is a row gathered at the end (row) or stacked at full width (stack), and closeButton puts a close icon button beside the title, and closeLabel renames it. The opening and closing buttons are given to an Atom with as.",
  },
  controls: [
    textControl<DialogContentProps, "title">("title", { ko: WORDS.ko.title, en: WORDS.en.title }, { target: "Dialog.Content", behaviorOnly: WHY }),
    textControl<DialogContentProps, "description">("description", { ko: WORDS.ko.description, en: WORDS.en.description }, { target: "Dialog.Content", behaviorOnly: WHY }),
    enumControl<DialogContentProps, "size">("size", vocab("DIALOG_SIZES"), { target: "Dialog.Content", behaviorOnly: WHY }),
    enumControl<DialogContentProps, "role">("role", local<DialogContentProps, "role">()(["dialog", "alertdialog"], "the two roles of a modal the browser names"), { target: "Dialog.Content", behaviorOnly: WHY }),
    enumControl<DialogContentProps, "actionsLayout">("actionsLayout", local<DialogContentProps, "actionsLayout">()(["row", "stack"], "Dialog's own two layouts: a row at the end, or stacked at full width"), { target: "Dialog.Content", behaviorOnly: WHY }),
    boolControl<DialogContentProps, "closeButton">("closeButton", false, { target: "Dialog.Content", behaviorOnly: WHY }),
    textControl<DialogContentProps, "closeLabel">("closeLabel", "", { placeholder: { ko: WORDS.ko.close, en: WORDS.en.close }, target: "Dialog.Content", behaviorOnly: WHY }),
    boolControl<DialogContentProps, "dismissable">("dismissable", true, { target: "Dialog.Content", behaviorOnly: WHY }),
    boolControl<DialogContentProps, "keyboardDismissDisabled">("keyboardDismissDisabled", false, { target: "Dialog.Content", behaviorOnly: WHY }),
  ],
  defaults: { size: "sm", role: "dialog", actionsLayout: "row", dismissable: true },
  omitted: {
    open: "state of the root, opened by the sample's own trigger",
    defaultOpen: "the sample starts closed so a closed render shows its trigger",
    onOpenChange: "a function; a select cannot hold one",
    children: "the sample's own content, written in the sample's words",
    actions: "a slot the sample fills with its own content",
    initialFocusRef: "a ref to a node of the sample",
  },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    return (
      <Dialog>
        <Button as={Dialog.Trigger} accent="error" variant="hairline">{w.open}</Button>
        <Dialog.Content
          title={words(state, "title")}
          description={words(state, "description") || undefined}
          size={pick<NonNullable<DialogContentProps["size"]>>(state, "size")}
          role={pick<NonNullable<DialogContentProps["role"]>>(state, "role")}
          actionsLayout={pick<NonNullable<DialogContentProps["actionsLayout"]>>(state, "actionsLayout")}
          closeButton={flag(state, "closeButton")}
          closeLabel={words(state, "closeLabel") || undefined}
          dismissable={flag(state, "dismissable")}
          keyboardDismissDisabled={flag(state, "keyboardDismissDisabled")}
          actions={
            <>
              <Button as={Dialog.Close} variant="ghost">{w.cancel}</Button>
              <Button as={Dialog.Close} accent="error" onClick={named("remove", () => undefined)}>{w.delete}</Button>
            </>
          }
        />
      </Dialog>
    );
  },
});
