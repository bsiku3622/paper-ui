# SettingRow

SettingRow는 결정 하나를 한 줄에 놓습니다. 이름(과 설명)이 앞에, 그 결정을 내리는 컨트롤이 끝에 서고, `SettingRow.List`가 줄들을 선으로 쌓습니다. 손으로 지어 온 설정 줄과 속성 패널의 이름 + 컨트롤 줄을 대신합니다. 레이아웃과 배선만 하고 자기 모습은 없습니다 — 선은 `lineRule`의 base 선이고 글자는 `Text`입니다.

## 언제 쓰는가

- 입력은 [FormField](../primitives/field.md)입니다. FormField는 이름이 위에 서고 설명과 오류 칸이 있습니다. SettingRow는 결정이라 이름이 앞에 서고 오류 칸이 없습니다.
- 둘은 같은 id 배선을 씁니다. label의 `htmlFor`, 컨트롤의 `id`, 설명의 `aria-describedby`, `disabled`, `required`를 FormField와 똑같이 잇기 때문에 접근성 문법이 둘로 갈리지 않습니다.
- 결정이 아니라 알리는 말이면 [Notice](notice.md)를 씁니다.

## prop

| prop | 값 | 기본값 |
| --- | --- | --- |
| `label` | 이름 (필수) | |
| `description` | 이름 아래의 한 줄 설명. 컨트롤의 `aria-describedby`로 이어집니다 | 없음 |
| `orientation` | `horizontal` · `vertical` (`ORIENTATIONS`) | `horizontal` |
| `id` | 컨트롤의 id. 주지 않으면 생성합니다 | 생성 |
| `disabled` · `required` | 컨트롤로 갑니다 | `false` |
| `children` | 컨트롤 하나: `Switch` · `Checkbox` · `Select` · `Field` · `Slider` 등 (필수) | |
| `className` · `data-testid` | 눈에 보이는 상자(뿌리)로 | 없음 |

`error`와 `invalid`는 prop이 아닙니다. 타입에서 빠져 있습니다. `SettingRow.List`는 `ul`이고 `className` · `data-testid`와 native 속성을 받습니다.

```tsx
import { Select, SettingRow, Slider, Switch } from "@studio-baeks/paper-ui";

export function Preferences() {
  return (
    <SettingRow.List>
      <SettingRow label="동기화" description="여러 기기의 사본을 같게 맞춥니다.">
        <Switch defaultChecked />
      </SettingRow>
      <SettingRow label="테마">
        <Select defaultValue="system">
          <Select.Option value="system">시스템</Select.Option>
          <Select.Option value="light">라이트</Select.Option>
          <Select.Option value="dark">다크</Select.Option>
        </Select>
      </SettingRow>
      <SettingRow label="음량">
        <Slider min={0} max={10} defaultValue={4} />
      </SettingRow>
    </SettingRow.List>
  );
}
```

## 배치

[contract:molecules.setting-row.orientation]: #
`horizontal`은 이름 칸이 앞에서 남는 폭을 차지하고 컨트롤이 끝에 섭니다. 줄이 좁아 이름 칸의 최소 폭(`Dimension` `md`)과 컨트롤이 한 줄에 못 들어가면 컨트롤이 이름 밑으로 내려가 줄이 넘치지 않습니다. `vertical`은 이름 칸 아래에 컨트롤을 놓고, 속성 패널처럼 좁은 열에 맞습니다. 두 방향 모두 마크업의 순서는 이름 다음 컨트롤입니다.

[contract:molecules.setting-row.list]: #
`SettingRow.List` 안의 줄은 `li`, 밖의 줄은 `div`입니다. 목록은 `ul`이고, 줄 사이에 base 선 한 줄이 그어지며 마지막 줄 아래에는 없습니다.

[contract:molecules.setting-row.targets]: #
ref와 native 속성(`lang` · `aria-*` 등)은 뿌리 요소로 가고, `className`과 `data-testid`도 같은 뿌리로 갑니다. 뿌리가 눈에 보이는 상자입니다. `id`는 뿌리가 아니라 컨트롤의 id입니다.

## 접근성

[contract:molecules.setting-row.wiring]: #
이름은 `label` 요소(`htmlFor`)이고 컨트롤의 접근 가능한 이름이 됩니다. 컨트롤은 `id`, 설명을 가리키는 `aria-describedby`, `disabled`, `required`를 FormField와 같은 context에서 받습니다. 읽는 컨트롤은 `Switch` · `Checkbox` · `Radio` · `Select` · `Field` · `Textarea` · `Slider`입니다. `SegmentControl`은 이 context를 읽지 않는 묶음이라, 줄 안에 두려면 자기 `aria-label`을 줍니다.

[contract:molecules.setting-row.label-click]: #
이름은 native label이라 눌러도 `Switch`나 `Checkbox`가 바뀝니다. 컨트롤마다 Tab 정지는 하나이고 줄 자체는 포커스를 받지 않습니다.

[contract:molecules.setting-row.no-error]: #
오류 칸이 없습니다. `error`와 `invalid`는 prop이 아니고, 컨트롤에 `aria-invalid`도 달리지 않습니다. 입력을 검증해야 하면 [FormField](../primitives/field.md)를 씁니다.

## 넣지 않은 것

오류 칸, 줄 안의 중첩 묶음, 묶음 머리글, 끌어서 옮기는 손잡이는 넣지 않았습니다.
