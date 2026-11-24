import { Button, ConfirmDialog, Dialog, type ConfirmDialogProps } from "@studio-baeks/paper-ui";

import { named } from "../jsx";
import { boolControl, defineSpec, enumControl, flag, local, pick, textControl, vocab, words } from "../schema";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { open: "삭제…", title: "항목을 삭제할까요?", description: "되돌릴 수 없습니다.", confirm: "삭제", wrong: "삭제하지 못했습니다. 다시 시도해 주세요." },
  en: { open: "Delete…", title: "Delete this entry?", description: "This cannot be undone.", confirm: "Delete", wrong: "It could not be deleted. Try again." },
};

const WHY = "ConfirmDialog renders nothing until it opens, so a closed render has no markup for it";

const settle = (fails: boolean) => new Promise<void>((resolve, reject) => setTimeout(fails ? () => reject(new Error("failed")) : resolve, 900));

export default defineSpec({
  name: "ConfirmDialog",
  blurb: {
    ko: "Dialog 위에 선 예·아니오 확인입니다. 열고 닫는 일과 포커스는 Dialog의 것이고, ConfirmDialog는 취소 · 확인 줄과 기다림과 실패를 더합니다. onConfirm이 promise를 돌려주면 끝날 때까지 확인 버튼이 loading이고 취소는 꺼지며 바깥 누르기와 Escape로 닫히지 않습니다. 끝나면 onOpenChange(false)로 닫히고, 거부되면 열린 채 Notice의 error 줄이 actions 위에 나타나 alert로 읽히며 다음 확인이 그것을 지웁니다. tone이 danger면 alertdialog에 error 확인 버튼이고 처음 포커스는 취소에 있고, default면 dialog에 primary 확인 버튼이고 처음 포커스는 확인에 있습니다. solid는 확인 버튼 하나입니다. 여는 버튼은 trigger로 건넵니다. errorText 스위치를 켜면 이 화면의 onConfirm이 거부로 끝나 그 줄을 볼 수 있습니다.",
    en: "A yes or no confirmation on Dialog. Opening, closing and focus are Dialog's; ConfirmDialog adds the cancel and confirm row, the wait and the failure. When onConfirm returns a promise, the confirm button is loading until it settles, cancel is disabled, and outside press and Escape do not close it. When it resolves the dialog closes through onOpenChange(false); when it rejects the dialog stays open and a Notice with tone error appears above the actions, read as an alert, and the next confirm clears it. With tone danger it is an alertdialog with an error confirm button and first focus on cancel; with default it is a dialog with a primary confirm button and first focus on confirm. Only the confirm button is solid. The opening button is given as trigger. With the errorText switch on, this page's onConfirm ends in a rejection so the line can be seen.",
  },
  controls: [
    enumControl<ConfirmDialogProps, "tone">("tone", local<ConfirmDialogProps, "tone">()(["default", "danger"], "ConfirmDialog's own two tones: a plain confirmation, or one that cannot be undone"), { behaviorOnly: WHY }),
    textControl<ConfirmDialogProps, "title">("title", { ko: WORDS.ko.title, en: WORDS.en.title }, { behaviorOnly: WHY }),
    boolControl<ConfirmDialogProps, "description">("description", true, { example: { ko: WORDS.ko.description, en: WORDS.en.description }, type: "ReactNode", behaviorOnly: WHY }),
    enumControl<ConfirmDialogProps, "size">("size", vocab("DIALOG_SIZES"), { behaviorOnly: WHY }),
    textControl<ConfirmDialogProps, "confirmLabel">("confirmLabel", { ko: WORDS.ko.confirm, en: WORDS.en.confirm }, { behaviorOnly: WHY }),
    boolControl<ConfirmDialogProps, "errorText">("errorText", false, { example: { ko: WORDS.ko.wrong, en: WORDS.en.wrong }, type: "ReactNode | ((error: unknown) => ReactNode)", behaviorOnly: WHY }),
  ],
  defaults: { tone: "default" },
  omitted: {
    open: "state of the root, opened by the sample's own trigger",
    defaultOpen: "the sample starts closed so a closed render shows its trigger",
    onOpenChange: "a function; a select cannot hold one",
    trigger: "a slot the sample fills with its own content",
    cancelLabel: "text in the sample's words",
    onConfirm: "a function; a select cannot hold one",
    children: "the sample's own content, written in the sample's words",
  },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    const fails = flag(state, "errorText");
    return (
      <ConfirmDialog
        trigger={<Button as={Dialog.Trigger} accent="error" variant="hairline">{w.open}</Button>}
        title={words(state, "title")}
        description={flag(state, "description") ? w.description : undefined}
        tone={pick<NonNullable<ConfirmDialogProps["tone"]>>(state, "tone")}
        size={pick<NonNullable<ConfirmDialogProps["size"]>>(state, "size")}
        confirmLabel={words(state, "confirmLabel") || undefined}
        errorText={fails ? w.wrong : undefined}
        onConfirm={named("remove", () => settle(fails))}
      />
    );
  },
});
