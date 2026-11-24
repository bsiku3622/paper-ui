# Forms

This page builds one profile form out of real parts, from start to finish. It ties a label, a description and an error to each input, tells the user where something is wrong, locks the button while saving, and goes on to reading the values. The code comes first, and the sections below explain it line by line.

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

## One input, one FormField

`FormField` wraps one input and ties the label, the description and the error to it. The label's `htmlFor`, the input's `id` and the `aria-describedby` that points to the description and the error are matched without the app writing them. `Field`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Switch`, `Slider`, `DatePicker` and `DateRangePicker` receive that relation just by standing inside a FormField ([Field](../primitives/field.md)). Putting two inputs in one FormField raises an error in development, so two inputs mean two FormFields.

`description` is helper text under the input, and `error` is drawn only while `invalid` is true. Giving an error message without `invalid` shows nothing. `required` only passes the native `required` to the input and draws no mark on the label, so if you need a required mark the app writes it into the label text.

For the look of an input's error, give only one of the two. When the FormField is `invalid`, `Field` gets `aria-invalid` and the error edge by itself, and giving the input `status="error"` brings `aria-invalid` along. The code above gives only `invalid` and no `status`. The message appears only on an error, and the message and `aria-invalid` go together so that color is not the only signal.

The contract for this rule is in [Atoms](../atoms/README.md#states-and-accessibility) and [Field](../primitives/field.md#input-and-description-relations), so this page does not restate it.

## One decision per line

An on-or-off decision is a setting, not an input. When you need a line with the name in front, the control at the end and no error slot, use [SettingRow](../molecules/setting-row.md). It uses the same id wiring as FormField, so the `Switch` keeps its name and description. If the input has to be validated, use FormField, not SettingRow.

## Groups

FormField is for one input, so you mark up a group of several inputs yourself. A set of Radios is one. The code above names a `role="radiogroup"` element with `aria-labelledby`, and each Radio shares the same `name`. This group markup belongs to the app and is not a part the package gives. Give every Radio of a group the same `status`, or give the group element `aria-invalid`.

A period is not a group. `DateRangePicker` has one button as its input, so it goes into one FormField as it is.

## When to validate

This section is a recommended order, not a rule of the package. Show a field's error when the user first leaves it (`onBlur`), and show every field's error at once on submit. Showing errors while the user is still typing tells them an unfinished input is wrong. In the code above `touched` holds this distinction, and `shown(key)` returns only the errors of fields that were touched.

## Error summary and focus

When a submit is blocked, do two things. Move focus to the first invalid input, and say what happened with `announce`. The package does not move the focus, so the app does it with a `ref`. `announce(message, { politeness })` is read without leaving an element on screen, and an urgent message goes as `assertive` ([A11y](../primitives/a11y.md#announcing-state-changes)). If you need an announcement that stays on screen, use a `LiveRegion` mounted from the start. If you want a visible summary above the form, [Notice](../molecules/notice.md) with `tone="error"` is read as `role="alert"` by itself. If both `announce` and a Notice announce the same thing it is read twice, so pick one.

## The submit button

A form has one solid button, and that is Save. Cancel or Clear steps back to `hairline`, and because they are inside a panel and a form, both are `shape="rounded"`. Keep the two buttons at the same `size` so their heights match. When a button has to fill the width, as in a narrow login form, there is `fullWidth`.

`loading` makes the button busy, not disabled. It keeps focus, only blocks the press and the submit by Enter, and, if focus is on the button, reads `loadingLabel` (by default the language's "Loading") once. To lock the inputs while saving as well, give them `readOnly` or `disabled`, and the two mean what they mean natively. A `readOnly` input takes focus and its value is submitted; a `disabled` input takes no focus and drops out of the submit. Because the values must not drop out of the submit while saving, `readOnly` is the one we recommend. The `busy` check on the first line of `submit` in the code above stays anyway.

To leave a note on screen that the save finished, put [Toast](../components/toast.md)'s `toast("Profile saved.", { tone: "success" })` where the code above has `announce("Profile saved.")`. A toast is read with `announce()` by itself as it appears, so do not call both. The error of a wrong input is not taken away as a toast; it stays as the FormField `error` above.

## Form values

An input given a `name` is read through `FormData`. A `Select`'s value and ref belong to the hidden native `select`, so with a `name` it is submitted like any other input. `DatePicker` takes `name`, and `DateRangePicker` takes `startName` and `endName`, and they send ISO dates through hidden inputs. `FileTrigger` has no `name`. It empties its input after each choice so the same file can be chosen twice in a row, so there is no file to put in the form; files arrive through `onFiles` and the app uploads them.

```tsx
import type { FormEvent } from "react";

export function read(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  return { language: data.get("language"), scope: data.get("scope"), updates: data.get("updates") };
}
```

A Switch and a Checkbox send a value only while on (the rule of native inputs), and while off `data.get` is `null`.

## Checklist

- One FormField per input, and two FormFields when there are two inputs
- A group (Radio) wrapped by hand in a named `role="radiogroup"`
- The error message given together with `invalid`, with `status` and `aria-invalid` not given twice
- Focus moved to the first error, and announced by `announce` or by one Notice
- Only one solid button in the area, Save, and `rounded` buttons inside the panel
- A `name` on every input whose value you read
