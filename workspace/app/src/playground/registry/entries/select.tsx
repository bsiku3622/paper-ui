import { Select, type SelectProps } from "@studio-baeks/paper-ui";

import { boolControl, defineSpec, enumControl, flag, pick, vocab } from "../schema";
import { narrow } from "./examples.css";
import { pick as inLocale } from "../../../site/locale";

const WORDS = {
  ko: { a: "옵션 A", group: "추가 옵션", b: "옵션 B", c: "옵션 C" },
  en: { a: "Option A", group: "More options", b: "Option B", c: "Option C" },
};

export default defineSpec({
  name: "Select",
  blurb: { ko: "native select anatomy를 Select.Option과 Select.Group으로 드러냅니다. Button·Field와 같은 사다리와 status·variant·fill 축을 쓰고, 면을 고르지 않으면 Field처럼 control.field 면에 border.base 선 한 줄(라이트는 흰 면에 회색 선)로 서며, 다크에서는 선이 면과 같은 색이라 틀이 선 없는 면으로 읽힙니다. hairline과 ghost의 차이는 라이트에서 드러납니다. option 안에는 native 계약에 맞게 텍스트만 둡니다.", en: "Exposes the native select anatomy as Select.Option and Select.Group. It uses the same ladder and the status, variant and fill axes as Button and Field; without a face it stands like Field, a control.field face with one border.base line (white with grey in light). In dark the line is the colour of the face, so the frame reads as a lineless face; hairline and ghost differ in light. An option holds only text, as the native contract requires." },
  controls: [
    enumControl<SelectProps, "status">("status", vocab("STATUSES")),
    enumControl<SelectProps, "size">("size", vocab("CONTROL_SIZES")),
    enumControl<SelectProps, "fontSize">("fontSize", vocab("CONTROL_FONT_SIZES")),
    enumControl<SelectProps, "shape">("shape", vocab("CONTROL_SHAPES")),
    enumControl<SelectProps, "variant">("variant", vocab("INPUT_VARIANTS")),
    enumControl<SelectProps, "fill">("fill", vocab("SURFACE_FILLS")),
    boolControl<SelectProps, "shadow">("shadow"),
    boolControl<SelectProps, "disabled">("disabled"),
  ],
  defaults: { size: "md", shape: "rounded", variant: "hairline" },
  omitted: {
    children: "the options, which the sample writes",
  },
  sheet: { matrix: { rows: "fill", columns: "variant" }, strips: [{ key: "shape" }, { key: "size" }, { key: "status" }] },
  subject: (state, _harness, locale) => {
    const w = inLocale(WORDS, locale);
    return (
    <Select
      status={pick<NonNullable<SelectProps["status"]>>(state, "status")}
      size={pick<NonNullable<SelectProps["size"]>>(state, "size")}
      fontSize={pick<NonNullable<SelectProps["fontSize"]>>(state, "fontSize")}
      shape={pick<NonNullable<SelectProps["shape"]>>(state, "shape")}
      variant={pick<NonNullable<SelectProps["variant"]>>(state, "variant")}
      fill={pick<NonNullable<SelectProps["fill"]>>(state, "fill")}
      shadow={flag(state, "shadow")}
      disabled={flag(state, "disabled")}
    >
      <Select.Option value="a">{w.a}</Select.Option>
      <Select.Group label={w.group}>
        <Select.Option value="b">{w.b}</Select.Option>
        <Select.Option value="c">{w.c}</Select.Option>
      </Select.Group>
    </Select>
    );
  },
  Stage: ({ subject }) => <div className={narrow}>{subject}</div>,
});
