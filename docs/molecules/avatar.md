# Avatar

Avatar는 사람이나 대상의 표식입니다. 그림이나 이름의 머리글자를 컨트롤 사다리의 정사각형에 담고, 곁에 늘어놓는 `Avatar.Group`이 넘치는 수를 칩 하나로 줄입니다. 레이아웃과 배선만 하고 자기 모습은 없습니다 — 면과 글자색은 `Paint`가, 정사각형은 `IconButton`과 같은 컨트롤 크기가 그립니다.

## 언제 쓰는가

- 상태를 한 낱말로 붙이려면 [Badge](../atoms/README.md)입니다. Avatar는 누구인지를 나타냅니다.
- 이름 옆에 놓을 때는 `decorative`를 주어 이름을 두 번 읽히지 않게 합니다. 이름이 곁에 없으면 Avatar가 이름을 말합니다.

## prop

| prop | 값 | 기본값 |
| --- | --- | --- |
| `name` | 머리글자와 접근 가능한 이름의 출처(필수) | |
| `src` | 그림 주소. 없거나 불러오지 못하면 머리글자 | 없음 |
| `size` | `xs` · `sm` · `md` · `lg` · `xl` (`CONTROL_SIZES`) | `md`. 그룹 안에서는 그룹의 `size` |
| `shape` | `sharp` · `small` · `rounded` · `pill` (`CONTROL_SHAPES`) | `pill`, 앱의 컨트롤 모양이 있으면 그것 |
| `accent` | `ACCENTS`의 하나. 주면 그 accent의 `soft` 면 | 없음(중립) |
| `decorative` | 이름이 곁에 적혀 있을 때 보조 기술에서 숨깁니다 | `false` |
| `className` · `data-testid` | 눈에 보이는 상자(뿌리)로 | 없음 |

`Avatar.Group`의 prop은 이렇습니다.

| prop | 값 | 기본값 |
| --- | --- | --- |
| `max` | 보이는 Avatar의 수. 나머지는 칩 하나 | `4` |
| `size` | 안의 Avatar에 건네는 크기. Avatar가 자기 `size`를 가지면 그쪽이 이깁니다 | `md` |
| `shape` | 안의 Avatar와 칩에 건네는 모양. Avatar가 자기 `shape`를 가지면 그쪽이 이깁니다 | 앱의 컨트롤 모양, 없으면 `pill` |
| `label` | 그룹의 이름. 주면 그룹이 `role="group"`이 됩니다 | 없음 |
| `moreLabel` | 칩의 이름을 바꾸는 문구. `{count}`가 넘치는 수로 채워집니다 | 언어 목록의 `avatarMore` |
| `children` | Avatar들 | |
| `className` · `data-testid` | 뿌리 `div`로 | 없음 |

```tsx
import { Avatar } from "@studio-baeks/paper-ui";

export function Reviewers() {
  return (
    <Avatar.Group label="검토자" max={3} size="sm">
      <Avatar name="김민수" />
      <Avatar name="이서연" />
      <Avatar name="Ada Lovelace" accent="info" />
      <Avatar name="Grace Hopper" />
      <Avatar name="Alan Turing" />
    </Avatar.Group>
  );
}
```

## 머리글자

[contract:molecules.avatar.initials]: #
머리글자는 `name`에서 코드 포인트로 뽑습니다. 낱말이 둘 이상이면 첫 낱말과 마지막 낱말의 첫 글자 둘을, 낱말이 하나면 그 첫 글자를 대문자로 씁니다. 그래서 한국어 이름은 첫 음절 하나가 됩니다. 공백은 몇 칸이든 하나로 보고, 이름이 비어 있으면 머리글자도 없습니다. `Intl.Segmenter`는 쓰지 않습니다(Firefox 121이 하한이라 없습니다).

| `name` | 머리글자 |
| --- | --- |
| `Ada Lovelace` | `AL` |
| `ada king lovelace` | `AL` |
| `Cher` | `C` |
| `백재원` | `백` |
| `김 민수` | `김민` |

## 그림

[contract:molecules.avatar.image]: #
`src`를 주면 `alt=""`인 `img`가 머리글자를 대신해 상자를 채우고(`object-fit: cover`), 상자의 모서리에 맞게 잘립니다. 불러오지 못하면 그림이 사라지고 머리글자로 돌아가며, `src`가 바뀌면 다시 시도합니다. 빈 `src`는 주지 않은 것과 같습니다. 그림은 이름의 일부가 아니라서 `alt`는 늘 비어 있고, 이름은 상자가 말합니다.

## 모습

[contract:molecules.avatar.paint]: #
기본은 `sunken` 면 위의 `muted`인 중립입니다. `accent`를 주면 그 accent의 `soft`입니다. 이름으로 색을 가르는 `accent="auto"`는 없습니다 — 이름이 사람을 오류나 경고의 색으로 칠하기 때문입니다. 그림자도 없고 눈에 띄는 선도 없습니다. 투명한 선 한 줄이 둘러서 forced colors에서는 시스템 색으로 그려져 경계가 남습니다. 머리글자 대비는 라이트와 다크 모두 중립과 모든 accent, 넘침 칩에서 4.5:1 이상입니다.

[contract:molecules.avatar.sizes]: #
상자는 같은 `size`의 `IconButton`과 높이와 너비가 같은 정사각형이고, `shape`는 `pill`이 기본입니다. 머리글자의 글자 크기는 `xs` · `sm`이 `label`, `md`가 `caption`, `lg` · `xl`이 `body`입니다.

## 그룹

[contract:molecules.avatar.group]: #
`Avatar.Group`은 겹치지 않고 `xs` 간격으로 늘어놓고, 자리가 모자라면 줄을 바꿉니다(겹치려면 바탕색의 고리가 필요하고, 그것은 색의 결정입니다). 앞에서 `max`개의 Avatar를 보이고, 더 있으면 Avatar와 같은 모양의 중립 칩이 `+N`을 보입니다. 칩은 `role="img"`이고 이름이 `외 N명`(영어는 `N more`)입니다. 모두 들어가면 칩이 없습니다. `size`와 `shape`는 안의 Avatar와 칩에 건네집니다. 세는 것은 직접 자식으로 놓인 요소뿐이라 Fragment는 하나로 셉니다. ref와 native 속성은 뿌리 `div`로, `className`과 `data-testid`도 같은 뿌리로 갑니다.

## 접근성

[contract:molecules.avatar.name]: #
Avatar의 ref와 native 속성(`id` · `lang` · `aria-*` 등)은 뿌리 `span`으로 가고, `className`과 `data-testid`도 같은 뿌리로 갑니다. 뿌리가 눈에 보이는 상자이면서 뜻을 가진 요소입니다. `name`이 비어 있으면 이름 없는 그림이 되지 않도록 `decorative`처럼 숨깁니다.

혼자 선 Avatar는 `role="img"`이고 `aria-label`이 `name`입니다. 머리글자나 그림은 따로 읽히지 않습니다. `decorative`를 주면 `aria-hidden`이 붙고 role과 이름이 없어집니다 — 이름이 곁에 적혀 있을 때 쓰는 것입니다. 그룹 안의 Avatar는 각자 자기 이름을 갖고, 칩은 `messages`의 `avatarMore`(또는 `moreLabel`)가 이름을 말하며, 그룹은 `label`을 줄 때만 `role="group"`입니다. 키보드로 닿는 곳은 없습니다 — Avatar는 컨트롤이 아닙니다.

## 넣지 않은 것

이름으로 색을 가르는 해시 색, 접속 상태 고리, 겹쳐 쌓기, 올리기와 고치기 화면, 회사나 물건용 모습은 넣지 않았습니다.
