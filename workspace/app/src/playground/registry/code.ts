import * as paperUi from "@studio-baeks/paper-ui";
import * as vocabulary from "@studio-baeks/paper-ui/tokens";

import { ParseError, componentNames, identifiersOf, parseChildrenText, parseOpeningTag, printJsx, sourceOf } from "./jsx";
import { pick as inLocale, type SiteLocale } from "../../site/locale";
import { normalized, type Control, type Spec, type State } from "./schema";
import * as demoStyles from "./entries/examples.css";

const DEMO_CLASSES: ReadonlySet<string> = new Set(
  Object.values(demoStyles).flatMap((value) => (typeof value === "string" ? value.split(" ") : [])),
);

const printed = (spec: Spec, state: State, harness: unknown, locale: SiteLocale, used?: Set<string>): { code: string; declarations: string[] } => {
  const tree = printJsx(spec.subject(state, harness, locale), {
    defaults: spec.defaults,
    scope: [spec.name, ...spec.controls.flatMap((control) => (control.target ? [control.target] : []))],
    names: componentNames(spec.parts),
    ignoreClasses: DEMO_CLASSES,
    ...(used ? { used } : {}),
  });
  const declarations = Object.values(spec.parts ?? {}).flatMap((part) => sourceOf(part) ?? []);
  return { code: [...declarations, tree].join("\n\n"), declarations };
};

export const codeOf = (spec: Spec, state: State, harness: unknown, locale: SiteLocale = "ko"): string => printed(spec, state, harness, locale).code;

const IMPORT_WIDTH = 88;

const importLine = (names: readonly string[], from: string): string => {
  const line = `import { ${names.join(", ")} } from "${from}";`;
  return line.length <= IMPORT_WIDTH ? line : `import {\n${names.map((name) => `  ${name},`).join("\n")}\n} from "${from}";`;
};

export const importsOf = (spec: Spec, state: State, harness: unknown, locale: SiteLocale = "ko"): string => {
  const used = new Set<string>();
  const { declarations } = printed(spec, state, harness, locale, used);
  for (const source of declarations) for (const word of identifiersOf(source)) used.add(word);
  const declared = new Set(Object.keys(spec.parts ?? {}));
  const exported = (module: object, word: string) => !declared.has(word) && Object.prototype.hasOwnProperty.call(module, word);
  const fromPackage = [...used].filter((word) => exported(paperUi, word)).sort();
  const fromTokens = [...used].filter((word) => !fromPackage.includes(word) && /^[A-Z][A-Z0-9_]+$/.test(word) && exported(vocabulary, word)).sort();
  return [fromPackage.length > 0 ? importLine(fromPackage, "@studio-baeks/paper-ui") : "", fromTokens.length > 0 ? importLine(fromTokens, "@studio-baeks/paper-ui/tokens") : ""].filter(Boolean).join("\n");
};

const read = (spec: Spec, control: Control, code: string): string | boolean | undefined => {
  const name = control.target ?? spec.name;
  const tag = parseOpeningTag(code, name);
  if (!tag) throw new ParseError({ ko: `${name} JSX를 읽을 수 없습니다.`, en: `${name} JSX cannot be read.` });
  const value = tag.attrs[control.prop];
  if (control.kind === "bool") {
    if (value === undefined) return spec.defaults[control.prop] === true;
    return typeof value === "boolean" ? value : true;
  } else if (control.kind === "enum") {
    if (value === undefined) {
      if (control.required) throw new ParseError({ ko: `${name}의 ${control.prop}은 필수입니다.`, en: `${control.prop} of ${name} is required.` });
      return undefined;
    }
    const option = typeof value === "number" || typeof value === "boolean" ? String(value) : value;
    if (typeof option === "string") {
      if (!control.options.includes(option)) throw new ParseError({ ko: `${control.prop}: "${option}"은 ${control.options.join(", ")} 중 하나여야 합니다.`, en: `${control.prop}: "${option}" must be one of ${control.options.join(", ")}.` });
      return option;
    }
  } else if (control.bind === "children") {
    const text = parseChildrenText(code, name);
    if (text === undefined) throw new ParseError({ ko: `${name}의 children을 글자로 읽을 수 없습니다.`, en: `The children of ${name} cannot be read as text.` });
    return text;
  } else {
    if (value === undefined) return "";
    if (typeof value === "string") return value;
  }
  throw new ParseError({ ko: `${name}의 ${control.prop} 값을 읽을 수 없습니다.`, en: `The value of ${control.prop} on ${name} cannot be read.` });
};

export const stateFromCode = (spec: Spec, code: string, previous: State, locale: SiteLocale = "ko"): { state: State } | { error: string } => {
  const next: State = { ...previous };
  try {
    for (const control of spec.controls) next[control.key] = read(spec, control, code);
  } catch (error) {
    if (error instanceof ParseError) return { error: inLocale(error.words, locale) };
    throw error;
  }
  return { state: normalized(spec, next) };
};
