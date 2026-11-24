import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useRef, useState, type FormEvent } from "react";
import { Button, Field, FormField, Inline, Panel, Radio, Select, SettingRow, Stack, Switch, Text, Textarea, announce } from "@studio-baeks/paper-ui";

// Mirrors the first code block of docs/guides/forms.md; keep the two in step.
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

type Save = (values: Values) => Promise<void>;

const mount = (save = vi.fn<Save>(async () => undefined)) => {
  render(<ProfileForm save={save} />);
  return save;
};

describe("the forms guide's example", () => {
  it("ties each label to its input and each description to the input it describes", () => {
    mount();
    const email = screen.getByLabelText("Email");
    expect(email.tagName).toBe("INPUT");
    const described = email.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(described)?.textContent).toBe("We write to this address.");
    expect(screen.getByLabelText("Name").hasAttribute("aria-invalid")).toBe(false);
  });

  it("keeps errors back until a field is left, then ties the message to the input", () => {
    mount();
    const name = screen.getByLabelText("Name");
    expect(screen.queryByText("Enter at least two characters.")).toBeNull();
    fireEvent.blur(name);
    expect(screen.getByText("Enter at least two characters.")).toBeTruthy();
    expect(name.getAttribute("aria-invalid")).toBe("true");
    expect(document.getElementById(name.getAttribute("aria-describedby") ?? "")?.textContent).toBe("Enter at least two characters.");
  });

  it("blocks a submit with errors, moves focus to the first invalid input and saves nothing", () => {
    const save = mount();
    fireEvent.submit(screen.getByRole("form", { name: "Profile" }));
    expect(document.activeElement).toBe(screen.getByLabelText("Name"));
    expect(screen.getByText("Check the email format, for example name@example.com.")).toBeTruthy();
    expect(save).not.toHaveBeenCalled();
  });

  it("saves the values once they pass and holds the submit button busy meanwhile", async () => {
    let finish = () => {};
    const save = vi.fn<Save>(() => new Promise<void>((resolve) => { finish = resolve; }));
    render(<ProfileForm save={save} />);
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Ada" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
    fireEvent.submit(screen.getByRole("form", { name: "Profile" }));
    expect(save).toHaveBeenCalledTimes(1);
    expect(save.mock.calls[0]?.[0]).toMatchObject({ name: "Ada", email: "ada@example.com", language: "en", scope: "team", updates: true });
    await waitFor(() => expect(screen.getByRole("button", { name: "Save" }).getAttribute("aria-busy")).toBe("true"));
    finish();
    await waitFor(() => expect(screen.getByRole("button", { name: "Save" }).hasAttribute("aria-busy")).toBe(false));
  });

  it("names the radio group and shares one name across its radios", () => {
    mount();
    const group = screen.getByRole("radiogroup", { name: "Who can see your profile" });
    const radios = group.querySelectorAll<HTMLInputElement>("input[type=radio]");
    expect(radios.length).toBe(3);
    expect(new Set([...radios].map((radio) => radio.name))).toEqual(new Set(["scope"]));
  });

  it("puts named inputs into FormData, the hidden select and the switch included", () => {
    mount();
    const form = screen.getByRole("form", { name: "Profile" }) as HTMLFormElement;
    const data = new FormData(form);
    expect(data.get("language")).toBe("en");
    expect(data.get("scope")).toBe("team");
    expect(data.get("updates")).not.toBeNull();
    fireEvent.click(screen.getByLabelText("Product updates"));
    expect(new FormData(form).get("updates")).toBeNull();
  });
});
