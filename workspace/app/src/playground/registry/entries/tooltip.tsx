import { Icon, IconButton, Tooltip, type TooltipProps } from "@studio-baeks/paper-ui";

import { boolControl, defineSpec, enumControl, flag, local, pick, sample } from "../schema";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { label: "저장", text: "파일을 저장합니다" },
  en: { label: "Save", text: "Saves the file" },
};

const PLACEMENTS = ["top", "top start", "top end", "bottom", "bottom start", "bottom end", "start", "start top", "start bottom", "end", "end top", "end bottom"] as const;
type DelayControl = { openDelay?: string; closeDelay?: string };
const WHY = "Tooltip.Content renders nothing until the tooltip opens, so a closed render has no markup for it";

export default defineSpec({
  name: "Tooltip",
  blurb: {
    ko: "컨트롤을 가리키거나 키보드로 닿으면 뜨는 짧은 글입니다. Floating의 popover 위에 서서 role이 tooltip이고, 여는 대상은 Atom에 as로 건넨 Tooltip.Trigger이며 열려 있는 동안 aria-describedby로 글에 이어집니다. 마우스로 가리키면 openDelay 뒤에, 키보드 포커스(focus-visible)는 바로 열리고, 나가거나 포커스가 빠지면 closeDelay 뒤에 닫힙니다. 포인터가 글 위로 옮겨 가도 닫히지 않고, Escape는 포커스를 옮기지 않고 닫으며 감싼 Dialog나 Menu는 닫지 않습니다. 터치로는 열리지 않으니 꼭 필요한 정보는 Tooltip에만 두지 않습니다. 글에는 누를 것을 넣지 않고, 글자 없는 버튼에는 aria-label이 여전히 필요합니다. 막힌 버튼은 span으로 감싼 Trigger로 보여 줍니다. 검은 알약은 싣지 않았습니다.",
    en: "Short text that appears when a control is pointed at or reached by the keyboard. It stands on Floating's popover with role tooltip; what opens it is Tooltip.Trigger, given to an Atom with as, and while it is open the trigger points at the text with aria-describedby. Pointing with a mouse opens it after openDelay, keyboard focus (focus-visible) opens it at once, and leaving or losing focus closes it after closeDelay. The pointer can move onto the text without closing it, and Escape closes without moving focus and does not close a Dialog or Menu around it. Touch does not open it, so information that matters is not kept only in a Tooltip. The text holds nothing to press, and a button with no text still needs aria-label. A blocked button is shown by a Trigger wrapped as a span. The dark pill is not shipped.",
  },
  controls: [
    enumControl<TooltipProps, "placement">("placement", local<TooltipProps, "placement">()(PLACEMENTS, "Floating's twelve places around an anchor, each a side with an optional alignment"), { behaviorOnly: WHY }),
    enumControl<DelayControl, "openDelay">("openDelay", sample(["0", "200", "500", "1000"] as const, "openDelay takes any number of milliseconds"), { behaviorOnly: "the delay is the wait between pointing and opening" }),
    enumControl<DelayControl, "closeDelay">("closeDelay", sample(["0", "100", "300", "1000"] as const, "closeDelay takes any number of milliseconds"), { behaviorOnly: "the delay is the wait between leaving and closing" }),
    boolControl<TooltipProps, "disabled">("disabled", false, { behaviorOnly: "a disabled tooltip never opens, so a render of it shows only the trigger" }),
  ],
  defaults: { placement: "top", openDelay: 200, closeDelay: 100, disabled: false },
  omitted: {
    open: "state of the root, opened by pointing at the sample's own button",
    defaultOpen: "the sample starts closed so a closed render shows its button",
    onOpenChange: "a function; a select cannot hold one",
    children: "the sample's own content, written in the sample's words",
  },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    const openDelay = pick(state, "openDelay");
    const closeDelay = pick(state, "closeDelay");
    return (
      <Tooltip
        placement={pick<NonNullable<TooltipProps["placement"]>>(state, "placement")}
        openDelay={openDelay === undefined ? undefined : Number(openDelay)}
        closeDelay={closeDelay === undefined ? undefined : Number(closeDelay)}
        disabled={flag(state, "disabled")}
      >
        <IconButton as={Tooltip.Trigger} aria-label={w.label} variant="hairline">
          <Icon><path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6" /></Icon>
        </IconButton>
        <Tooltip.Content>{w.text}</Tooltip.Content>
      </Tooltip>
    );
  },
});
