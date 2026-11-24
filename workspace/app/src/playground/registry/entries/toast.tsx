import { Button, Surface, Toast, useToast, type ToastProps, type ToastOptions } from "@studio-baeks/paper-ui";

import { named } from "../jsx";
import { boolControl, defineSpec, enumControl, flag, local, pick, sample, vocab } from "../schema";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { open: "알림 띄우기", message: "휴지통으로 옮겼습니다", undo: "되돌리기" },
  en: { open: "Show a notice", message: "Moved to trash", undo: "Undo" },
};

const WHY = "A notice appears only when the function is called, so a closed render has no markup for it";

type RaiseProps = { tone?: ToastOptions["tone"]; action?: boolean; message: string; undo: string; children: string };
type TimeControl = { max?: string; duration?: string };

const Raise = ({ tone, action, message, undo, children }: RaiseProps) => {
  const toast = useToast();
  return <Button onClick={() => toast(message, { tone, action: action ? { label: undo, onSelect: () => undefined } : undefined })}>{children}</Button>;
};

export default defineSpec({
  name: "Toast",
  blurb: {
    ko: "바닥에 쌓였다가 저절로 사라지는 짧은 알림입니다. Toast를 앱 위쪽에 한 번 두고, useToast가 돌려주는 함수로 아래 어디서나 알림을 띄웁니다. 검은 알약 모양은 싣지 않았고, 약속은 docs 쪽에 있습니다.",
    en: "A short notice that stacks at the bottom and goes away by itself. Put Toast once high in the app and raise a notice from anywhere below it with the function useToast returns. The dark pill is not shipped; the contracts are on the docs page.",
  },
  controls: [
    enumControl<ToastProps, "placement">("placement", local<ToastProps, "placement">()(["bottom", "bottom-end"], "Toast's own two docks: centred, or at the end"), { behaviorOnly: WHY }),
    enumControl<TimeControl, "max">("max", sample(["1", "2", "3", "5"] as const, "max takes any positive integer"), { behaviorOnly: WHY }),
    enumControl<TimeControl, "duration">("duration", sample(["2000", "5000", "10000"] as const, "duration takes milliseconds, or null in code to keep a notice until it is dismissed"), { behaviorOnly: WHY }),
    enumControl<RaiseProps, "tone">("tone", vocab("NOTICE_TONES"), { target: "Raise", behaviorOnly: WHY }),
    boolControl<RaiseProps, "action">("action", false, { target: "Raise", behaviorOnly: WHY, example: { ko: "되돌리기 버튼", en: "an undo button" }, type: "{ label, onSelect }" }),
  ],
  defaults: { placement: "bottom-end", max: 3, duration: 5000, tone: "neutral" },
  omitted: {
    label: "an accessible name that the locale's messages give",
    dismissLabel: "an accessible name that the locale's messages give",
    children: "the sample's own content, written in the sample's words",
  },
  parts: {
    Raise: named(
      `const Raise = ({ tone, action, message, undo, children }) => {
  const toast = useToast();
  return (
    <Button onClick={() => toast(message, { tone, action: action ? { label: undo, onSelect: () => {} } : undefined })}>
      {children}
    </Button>
  );
};`,
      Raise,
    ),
  },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    const max = pick(state, "max");
    const duration = pick(state, "duration");
    return (
      <Toast
        placement={pick<NonNullable<ToastProps["placement"]>>(state, "placement")}
        max={max === undefined ? undefined : Number(max)}
        duration={duration === undefined ? undefined : Number(duration)}
      >
        <Raise tone={pick<NonNullable<ToastOptions["tone"]>>(state, "tone")} action={flag(state, "action")} message={w.message} undo={w.undo}>{w.open}</Raise>
      </Toast>
    );
  },
  Stage: ({ subject }) => (
    <Surface fill="canvas" radius="md" padding="lg" width="full">
      {subject}
    </Surface>
  ),
});
