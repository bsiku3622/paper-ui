# 폼

이 페이지는 프로필을 저장하는 폼 하나를 실제 부품으로 끝까지 짭니다. 입력마다 label · 설명 · 오류를 잇고, 틀린 곳을 알리고, 저장하는 동안 버튼을 잠그고, 값을 읽어 가는 데까지 이어집니다. 코드를 먼저 보고, 아래 절이 줄마다 이유를 짚습니다.

```tsx
import { useRef, useState, type FormEvent } from "react";
import { Button, Field, FormField, Inline, Panel, Radio, Select, SettingRow, Stack, Switch, Text, Textarea, announce } from "@studio-baeks/paper-ui";

type Values = { name: string; email: string; language: string; bio: string; scope: string; updates: boolean };
type Key = "name" | "email";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SCOPES = [
  { id: "team", label: "Everyone on the team" },
  { id: "invited", label: "Invited people only" },
  { id: "me", label: "Only me" },
];

const validate = (values: Values): Record<Key, string | undefined> => ({
  name: values.name.trim().length >= 2 ? undefined : "Enter at least two characters.",
  email: EMAIL.test(values.email.trim()) ? undefined : "Check the email format, for example name@example.com.",
});

export function ProfileForm({ save }: { save: (values: Values) => Promise<void> }) {
  const [values, setValues] = useState<Values>({ name: "", email: "", language: "en", bio: "", scope: "team", updates: true });
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [busy, setBusy] = useState(false);
  const refs = { name: useRef<HTMLInputElement>(null), email: useRef<HTMLInputElement>(null) };
  const errors = validate(values);
  const set = (patch: Partial<Values>) => setValues((previous) => ({ ...previous, ...patch }));
  const touch = (key: Key) => setTouched((previous) => ({ ...previous, [key]: true }));
  const shown = (key: Key) => (touched[key] ? errors[key] : undefined);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setTouched({ name: true, email: true });
    const first = (["name", "email"] as const).find((key) => errors[key]);
    if (first) {
      refs[first].current?.focus();
      announce("Some fields need attention.", { politeness: "assertive" });
      return;
    }
    setBusy(true);
    try {
      await save(values);
    } finally {
      setBusy(false);
    }
    announce("Profile saved.");
  };

  return (
    <Stack as="form" noValidate gap="lg" onSubmit={submit} aria-label="Profile">
      <Panel title="Profile">
        <FormField label="Name" required invalid={Boolean(shown("name"))} error={shown("name")}>
          <Field ref={refs.name} name="name" autoComplete="name" value={values.name} onChange={(event) => set({ name: event.target.value })} onBlur={() => touch("name")} />
        </FormField>
        <FormField label="Email" description="We write to this address." required invalid={Boolean(shown("email"))} error={shown("email")}>
          <Field ref={refs.email} name="email" type="email" autoComplete="email" readOnly={busy} value={values.email} onChange={(event) => set({ email: event.target.value })} onBlur={() => touch("email")} />
        </FormField>
        <FormField label="Language">
          <Select name="language" value={values.language} onChange={(event) => set({ language: event.target.value })}>
            <Select.Option value="en">English</Select.Option>
            <Select.Option value="ko">한국어</Select.Option>
          </Select>
        </FormField>
        <FormField label="About you" description={`${values.bio.length} / 160`}>
          <Textarea name="bio" rows={3} maxLength={160} value={values.bio} onChange={(event) => set({ bio: event.target.value })} />
        </FormField>
        <Stack gap="xs" role="radiogroup" aria-labelledby="scope-label">
          <Text id="scope-label" variant="label">Who can see your profile</Text>
          {SCOPES.map((scope) => (
            <Inline key={scope.id} as="label" gap="sm">
              <Radio name="scope" value={scope.id} checked={values.scope === scope.id} onChange={() => set({ scope: scope.id })} />
              <Text as="span">{scope.label}</Text>
            </Inline>
          ))}
        </Stack>
      </Panel>
      <Panel title="Notifications">
        <SettingRow.List>
          <SettingRow label="Product updates" description="A short email when something new ships.">
            <Switch name="updates" checked={values.updates} onChange={(event) => set({ updates: event.target.checked })} />
          </SettingRow>
        </SettingRow.List>
      </Panel>
      <Inline justify="end" gap="sm">
        <Button type="button" variant="hairline" shape="rounded" onClick={() => set({ name: "", email: "", bio: "" })}>Clear</Button>
        <Button type="submit" shape="rounded" loading={busy} loadingLabel="Saving">Save</Button>
      </Inline>
    </Stack>
  );
}
```

## 입력 하나는 FormField 하나

`FormField`는 입력 하나를 감싸고 label · 설명 · 오류를 입력에 이어 줍니다. label의 `htmlFor`와 입력의 `id`, 설명과 오류를 가리키는 `aria-describedby`는 앱이 쓰지 않아도 맞춰집니다. `Field` · `Textarea` · `Select` · `Checkbox` · `Radio` · `Switch` · `Slider`와 `DatePicker` · `DateRangePicker`는 FormField 안에 두기만 하면 그 관계를 받습니다([Field](../primitives/field.md)). 한 FormField 안에 입력을 둘 두면 개발 중에 오류가 나므로, 입력이 둘이면 FormField도 둘입니다.

`description`은 입력 아래에 놓이는 보조 글이고, `error`는 `invalid`가 참일 때만 그려집니다. 오류 문구만 주고 `invalid`를 빼면 아무것도 보이지 않습니다. `required`는 입력에 native `required`를 전할 뿐 label에 표시를 그리지 않으므로, 필수 표시가 필요하면 앱이 label 글에 적습니다.

입력의 오류 모양은 둘 중 하나만 주면 됩니다. FormField가 `invalid`이면 `Field`는 `aria-invalid`와 오류 테를 스스로 얻고, 입력에 `status="error"`를 주면 `aria-invalid`가 따라옵니다. 위 코드는 `invalid`만 주고 `status`는 주지 않습니다. 문구는 오류가 났을 때만 나타나고, 색만으로 알리지 않도록 문구와 `aria-invalid`가 함께 갑니다.

이 규칙의 계약은 [Atoms](../atoms/README.md#상태와-접근성)와 [Field](../primitives/field.md#입력과-설명의-관계)에 있어서 이 페이지는 다시 적지 않습니다.

## 한 줄에 결정 하나

켜고 끄는 결정은 입력이 아니라 설정입니다. 이름이 앞에 서고 컨트롤이 끝에 서며 오류 칸이 없는 줄이 필요하면 [SettingRow](../molecules/setting-row.md)를 씁니다. 같은 id 배선을 FormField와 똑같이 쓰므로 `Switch`의 이름과 설명이 그대로 읽힙니다. 검증해야 하는 입력이면 SettingRow가 아니라 FormField입니다.

## 묶음

FormField는 입력 하나를 위한 부품이라, 입력이 여럿인 묶음은 직접 마크업합니다. Radio 한 벌이 그렇습니다. 위 코드는 `role="radiogroup"` 요소에 `aria-labelledby`로 이름을 주고, 각 Radio는 같은 `name`으로 묶었습니다. 이 묶음 마크업은 앱의 것이고 패키지가 주는 부품이 아닙니다. 한 묶음의 Radio는 모두 같은 `status`를 주거나 묶음 요소에 `aria-invalid`를 줍니다.

기간은 묶음이 아닙니다. `DateRangePicker`는 단추 하나가 입력이므로 FormField 하나에 그대로 들어갑니다.

## 언제 검사하는가

이 절은 패키지의 규칙이 아니라 권하는 순서입니다. 입력을 처음 떠날 때(`onBlur`) 그 칸의 오류를 보이고, 제출할 때는 모든 칸을 한꺼번에 보입니다. 쓰는 도중에 오류를 띄우면 아직 끝나지 않은 입력을 틀렸다고 말하게 됩니다. 위 코드에서 `touched`가 이 구분을 쥐고, `shown(key)`는 만진 칸의 오류만 돌려줍니다.

## 오류 요약과 포커스

제출이 막혔을 때는 두 가지를 합니다. 첫 번째 틀린 입력으로 포커스를 옮기고, 무슨 일이 있었는지를 `announce`로 알립니다. 포커스를 옮기는 일은 패키지가 하지 않으므로 앱이 `ref`로 직접 합니다. `announce(message, { politeness })`는 화면에 요소를 남기지 않고 읽히며, 급한 알림은 `assertive`로 보냅니다([A11y](../primitives/a11y.md#상태-변화-알리기)). 화면에 남는 알림이 필요하면 처음부터 마운트해 둔 `LiveRegion`을 쓰고, 폼 위에 눈에 보이는 요약을 두고 싶으면 [Notice](../molecules/notice.md)의 `tone="error"`가 스스로 `role="alert"`로 읽힙니다. 같은 일을 `announce`와 Notice가 모두 알리면 두 번 읽히므로 하나만 고릅니다.

## 제출 버튼

폼 하나에는 solid 버튼 하나, 곧 저장입니다. 취소나 지우기는 `hairline`으로 물러나고, 패널 · 폼 안이므로 모두 `shape="rounded"`입니다. 두 버튼은 같은 `size`로 두어 높이를 맞춥니다. 좁은 로그인 폼처럼 버튼이 폭을 채워야 하면 `fullWidth`가 있습니다.

`loading`은 버튼을 비활성이 아닌 바쁜 상태로 만듭니다. 포커스를 잃지 않고, 누름과 Enter에 의한 제출만 막히며, 포커스가 버튼에 있으면 `loadingLabel`(기본은 언어별 '불러오는 중')을 한 번 읽어 줍니다. 저장하는 동안 입력까지 잠그려면 입력에 `readOnly`나 `disabled`를 주는데, 둘은 native 뜻 그대로입니다. `readOnly` 입력은 포커스를 받고 값도 제출되며, `disabled` 입력은 포커스를 받지 않고 제출에서 빠집니다. 저장하는 동안 값이 제출에서 빠지면 안 되므로 `readOnly`를 권합니다. 위 코드에서 `submit` 첫 줄의 `busy` 확인은 그래도 남겨 둡니다.

저장이 끝났다는 알림을 화면에 남기고 싶으면 위 코드의 `announce("Profile saved.")` 자리에 [Toast](../components/toast.md)의 `toast("Profile saved.", { tone: "success" })`를 둡니다. Toast는 뜨는 순간 스스로 `announce()`로 읽히므로 둘을 함께 부르지 않습니다. 틀린 입력의 오류는 알림으로 거두지 않고 위의 FormField `error`로 남깁니다.

## 폼 값

`name`을 준 입력은 `FormData`로 읽힙니다. `Select`의 값과 ref는 보이지 않는 native `select`의 것이라 `name`을 주면 다른 입력처럼 제출됩니다. `DatePicker`는 `name`, `DateRangePicker`는 `startName` · `endName`을 주면 ISO 날짜를 숨은 입력으로 실어 보냅니다. `FileTrigger`는 `name`이 없습니다. 같은 파일을 연달아 고를 수 있도록 선택 뒤에 input을 비우므로 폼에 실을 파일이 없고, 파일은 `onFiles`로 받아 앱이 올립니다.

```tsx
import type { FormEvent } from "react";

export function read(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  return { language: data.get("language"), scope: data.get("scope"), updates: data.get("updates") };
}
```

Switch와 Checkbox는 켜져 있을 때만 값이 실리고(native 입력의 규칙입니다), 꺼져 있으면 `data.get`이 `null`입니다.

## 점검

- 입력마다 FormField 하나, 입력이 둘이면 FormField도 둘인가
- 묶음(Radio)은 이름 있는 `role="radiogroup"`으로 직접 감쌌는가
- 오류 문구는 `invalid`와 함께 주었고, `status`와 `aria-invalid`를 겹쳐 주지 않았는가
- 첫 오류에 포커스를 옮기고 `announce`나 Notice 하나로 알렸는가
- 영역의 solid 버튼은 저장 하나이고, 패널 안 버튼은 `rounded`인가
- 값을 읽을 입력에 `name`을 주었는가
