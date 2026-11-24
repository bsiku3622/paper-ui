import { Avatar, Box, Stack, type AvatarProps } from "@studio-baeks/paper-ui";

import { boolControl, defineSpec, enumControl, flag, pick, sample, textControl, vocab, words } from "../schema";
import { useWords } from "../../../site/locale";

const IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3E%3Crect width='8' height='8' fill='gray'/%3E%3Ccircle cx='4' cy='3' r='1.6' fill='silver'/%3E%3C/svg%3E";

const WORDS = {
  ko: { names: ["김민수", "이서연", "박지호"], group: "같은 크기로 모인 아바타" },
  en: { names: ["Ada Lovelace", "Grace Hopper", "Alan Turing"], group: "Avatars gathered at the same size" },
};

export default defineSpec({
  name: "Avatar",
  blurb: {
    ko: "사람이나 대상의 표식입니다. 이름의 머리글자나 그림을 컨트롤 사다리의 정사각형에 담고, 그림이 없거나 불러오지 못하면 머리글자로 돌아갑니다. 기본은 sunken 위의 muted이고 accent를 주면 그 accent의 soft입니다. 이름으로 색을 가르지 않습니다. 이름이 role img의 이름이고, 곁에 이름이 적혀 있으면 decorative로 보조 기술에서 숨깁니다. Avatar.Group은 max까지 늘어놓고(자리가 모자라면 줄을 바꿉니다) 나머지는 외 N명 칩 하나로 줄입니다.",
    en: "A mark for a person or an entity. It holds the initials of a name or a picture in a square of the control ladder, and falls back to the initials when there is no picture or it fails to load. It is muted on sunken by default and the soft face of the accent when one is given; the name never chooses a colour. The name is the accessible name of a role img, and decorative hides it from assistive technology when the name is printed beside it. Avatar.Group lays them out side by side up to max (wrapping when short of room) and folds the rest into one overflow chip.",
  },
  controls: [
    textControl<AvatarProps, "name">("name", { ko: "백재원", en: "Ada Lovelace" }),
    enumControl<AvatarProps, "src">("src", sample([IMAGE], "a small inline picture, since the page has no network image to rely on"), { labels: { [IMAGE]: "sample picture" }, type: "string" }),
    enumControl<AvatarProps, "size">("size", vocab("CONTROL_SIZES")),
    enumControl<AvatarProps, "shape">("shape", vocab("CONTROL_SHAPES")),
    enumControl<AvatarProps, "accent">("accent", vocab("ACCENTS")),
    boolControl<AvatarProps, "decorative">("decorative"),
  ],
  defaults: { size: "md", shape: "pill" },
  sheet: { matrix: { rows: "size", columns: "shape" }, strips: [{ key: "accent" }, { key: "src" }] },
  subject: (state) => (
    <Avatar
      name={words(state, "name")}
      src={pick<string>(state, "src")}
      size={pick<NonNullable<AvatarProps["size"]>>(state, "size")}
      shape={pick<NonNullable<AvatarProps["shape"]>>(state, "shape")}
      accent={pick<NonNullable<AvatarProps["accent"]>>(state, "accent")}
      decorative={flag(state, "decorative")}
    />
  ),
  Stage: ({ subject, state }) => {
    const w = useWords(WORDS);
    return (
      <Stack gap="md" align="start">
        <Box>{subject}</Box>
        <Avatar.Group max={2} size={pick<NonNullable<AvatarProps["size"]>>(state, "size")} shape={pick<NonNullable<AvatarProps["shape"]>>(state, "shape")} label={w.group}>
          {w.names.map((name) => (
            <Avatar key={name} name={name} accent={pick<NonNullable<AvatarProps["accent"]>>(state, "accent")} />
          ))}
        </Avatar.Group>
      </Stack>
    );
  },
});
