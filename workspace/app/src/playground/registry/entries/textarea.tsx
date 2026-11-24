import { Textarea, type TextareaProps } from "@studio-baeks/paper-ui";

import { boolControl, defineSpec, enumControl, flag, pick, sample, subset, textControl, vocab, words } from "../schema";
import { wide } from "./examples.css";

type RowsControl = { rows?: string };

export default defineSpec({
  name: "Textarea",
  blurb: { ko: "여러 줄 입력입니다. Field와 같은 status·size·shape·variant·fill 축을 갖되 shape에 pill은 없고(여러 줄 상자에 알약은 맞지 않아 rounded로 섭니다), 면을 고르지 않으면 Field처럼 control.field 면에 border.base 선 한 줄(라이트는 흰 면에 회색 선)로 서며, 다크에서는 선이 면과 같은 색이라 틀이 선 없는 면으로 읽힙니다. hairline과 ghost의 차이는 라이트에서 드러납니다. 세로로만 resize합니다. size는 여백과 글자만 움직이고 높이는 rows가 정합니다. autosize를 켜면 rows가 최소 높이이고 내용을 따라 늘어납니다.", en: "A multi-line input. It has the same status, size, shape, variant and fill axes as Field, except that shape leaves out pill; without a face it stands like Field, a control.field face with one border.base line (white with grey in light). In dark the line is the colour of the face, so the frame reads as a lineless face; hairline and ghost differ in light. It resizes vertically only. size moves only padding and text; rows sets the height, and with autosize it is the least height and the box grows with its content." },
  controls: [
    textControl<TextareaProps, "placeholder">("placeholder", { ko: "여러 줄 입력…", en: "Multi-line input…" }),
    enumControl<RowsControl, "rows">("rows", sample(["1", "2", "3", "4", "6"] as const, "rows takes any positive integer")),
    enumControl<TextareaProps, "status">("status", vocab("STATUSES")),
    enumControl<TextareaProps, "size">("size", vocab("CONTROL_SIZES")),
    enumControl<TextareaProps, "fontSize">("fontSize", vocab("CONTROL_FONT_SIZES")),
    enumControl<TextareaProps, "shape">("shape", subset("CONTROL_SHAPES", ["sharp", "small", "rounded"], "pill is half the height, which on a multi-line box draws a stadium")),
    enumControl<TextareaProps, "variant">("variant", vocab("INPUT_VARIANTS")),
    enumControl<TextareaProps, "fill">("fill", vocab("SURFACE_FILLS")),
    boolControl<TextareaProps, "shadow">("shadow"),
    boolControl<TextareaProps, "autosize">("autosize"),
    boolControl<TextareaProps, "disabled">("disabled"),
  ],
  defaults: { size: "md", shape: "rounded", variant: "hairline", rows: 4 },
  sheet: { matrix: { rows: "fill", columns: "variant" }, strips: [{ key: "shape" }, { key: "size" }, { key: "status" }] },
  subject: (state) => {
    const rows = pick(state, "rows");
    return (
      <Textarea
        placeholder={words(state, "placeholder") || undefined}
        rows={rows === undefined ? undefined : Number(rows)}
        status={pick<NonNullable<TextareaProps["status"]>>(state, "status")}
        size={pick<NonNullable<TextareaProps["size"]>>(state, "size")}
        fontSize={pick<NonNullable<TextareaProps["fontSize"]>>(state, "fontSize")}
        shape={pick<NonNullable<TextareaProps["shape"]>>(state, "shape")}
        variant={pick<NonNullable<TextareaProps["variant"]>>(state, "variant")}
        fill={pick<NonNullable<TextareaProps["fill"]>>(state, "fill")}
        shadow={flag(state, "shadow")}
        autosize={flag(state, "autosize")}
        disabled={flag(state, "disabled")}
      />
    );
  },
  Stage: ({ subject }) => <div className={wide}>{subject}</div>,
});
