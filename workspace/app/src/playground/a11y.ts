import type { Bilingual } from "../site/locale";
import type { KeyRow } from "./registry/schema";

export type A11yRow = { role: string; name: string; aria: readonly string[]; tab: number | null };
export type KeyLine = { role: string; key: string; action: Bilingual<string> };

const NATIVE_TAB_STOP = "a[href], button, input:not([type=hidden]), select, textarea, summary, [contenteditable=true]";
const CANDIDATES = `${NATIVE_TAB_STOP}, [role], [tabindex], nav, dialog, img[alt], output, progress, meter`;
const OUT_OF_THE_TREE = "[inert], [aria-hidden=true], [hidden]";

const INPUT_ROLES: Record<string, string> = { checkbox: "checkbox", radio: "radio", range: "slider", number: "spinbutton", search: "searchbox", button: "button", submit: "button", reset: "button" };
const TAG_ROLES: Record<string, string> = { button: "button", summary: "button", textarea: "textbox", nav: "navigation", dialog: "dialog", img: "img", output: "status", progress: "progressbar", meter: "meter" };
const NAMED_BY_CONTENT = new Set(["button", "link", "tab", "option", "menuitem", "menuitemcheckbox", "menuitemradio", "treeitem", "heading", "cell", "columnheader", "rowheader", "tooltip"]);
const NAME_LIMIT = 48;

const squash = (text: string | null) => (text ?? "").replace(/\s+/g, " ").trim();

export const roleOf = (element: Element): string => {
  const given = element.getAttribute("role")?.trim().split(/\s+/)[0];
  if (given) return given;
  const tag = element.tagName.toLowerCase();
  if (tag === "input") return INPUT_ROLES[(element as HTMLInputElement).type] ?? "textbox";
  if (tag === "a") return element.hasAttribute("href") ? "link" : "";
  if (tag === "select") return (element as HTMLSelectElement).multiple || (element as HTMLSelectElement).size > 1 ? "listbox" : "combobox";
  return TAG_ROLES[tag] ?? "";
};

const textOf = (node: Node): string =>
  node.nodeType === Node.TEXT_NODE ? (node.textContent ?? "") : Array.from(node.childNodes, textOf).join(" ");

const nameOf = (element: Element, role: string): string => {
  const by = element.getAttribute("aria-labelledby");
  if (by) {
    const named = squash(by.split(/\s+/).map((id) => element.ownerDocument.getElementById(id)?.textContent ?? "").join(" "));
    if (named) return named;
  }
  const label = squash(element.getAttribute("aria-label"));
  if (label) return label;
  const labels = (element as HTMLInputElement).labels;
  if (labels && labels.length > 0) {
    const named = squash(Array.from(labels, (node) => node.textContent).join(" "));
    if (named) return named;
  }
  const alt = squash(element.getAttribute("alt"));
  if (alt) return alt;
  const tag = element.tagName.toLowerCase();
  if (NAMED_BY_CONTENT.has(role) || tag === "button" || tag === "a" || tag === "summary") {
    const content = squash(textOf(element));
    if (content) return content;
  }
  return squash(element.getAttribute("title"));
};

const clipped = (text: string) => (text.length > NAME_LIMIT ? `${text.slice(0, NAME_LIMIT - 1)}…` : text);

const ID_REFERENCES = new Set(["aria-controls", "aria-owns", "aria-describedby", "aria-details", "aria-errormessage", "aria-flowto", "aria-activedescendant"]);

const ariaOf = (element: Element): string[] =>
  Array.from(element.attributes)
    .filter((attribute) => attribute.name.startsWith("aria-") && attribute.name !== "aria-label" && attribute.name !== "aria-labelledby")
    .map((attribute) => (ID_REFERENCES.has(attribute.name) ? attribute.name : `${attribute.name}="${attribute.value}"`));

const reachable = (element: Element, root: Element): boolean => {
  if (element.matches(":disabled")) return false;
  const given = element.getAttribute("tabindex");
  if (given !== null) return Number.parseInt(given, 10) >= 0;
  if (!element.matches(NATIVE_TAB_STOP)) return false;
  if (element instanceof HTMLInputElement && element.type === "radio" && element.name) {
    if (element.checked) return true;
    const group = Array.from(root.querySelectorAll<HTMLInputElement>("input[type=radio]")).filter((radio) => radio.name === element.name && radio.form === element.form);
    return !group.some((radio) => radio.checked) && group[0] === element;
  }
  return true;
};

const shown = (element: Element, root: Element): boolean => {
  const hidden = element.closest(OUT_OF_THE_TREE);
  if (hidden && root.contains(hidden)) return false;
  return typeof element.checkVisibility !== "function" || element.checkVisibility({ visibilityProperty: true });
};

export const walkPreview = (root: Element): A11yRow[] => {
  const rows: A11yRow[] = [];
  const stops: { row: A11yRow; index: number; order: number }[] = [];
  for (const element of root.querySelectorAll(CANDIDATES)) {
    if (!shown(element, root)) continue;
    const role = roleOf(element);
    if (role === "presentation" || role === "none") continue;
    const row: A11yRow = { role, name: clipped(nameOf(element, role)), aria: ariaOf(element), tab: null };
    rows.push(row);
    if (reachable(element, root)) stops.push({ row, index: stops.length, order: Number.parseInt(element.getAttribute("tabindex") ?? "", 10) || Number.POSITIVE_INFINITY });
  }
  stops.sort((a, b) => a.order - b.order || a.index - b.index).forEach(({ row }, at) => {
    row.tab = at + 1;
  });
  return rows;
};

const move = (key: string, action: Bilingual<string>): KeyRow => ({ key, action });
const none = (ko: string, en: string): KeyRow => move("—", { ko, en });

export const ROLE_KEYS: Readonly<Record<string, readonly KeyRow[]>> = {
  button: [move("Space · Enter", { ko: "누릅니다", en: "Presses it" })],
  link: [move("Enter", { ko: "링크로 갑니다", en: "Follows the link" })],
  switch: [move("Space", { ko: "켜고 끕니다", en: "Turns it on or off" })],
  checkbox: [move("Space", { ko: "체크를 바꿉니다", en: "Toggles the check" })],
  radio: [move("← → ↑ ↓", { ko: "옆 항목으로 옮기며 고릅니다", en: "Moves to the next item and chooses it" }), move("Space", { ko: "초점이 있는 항목을 고릅니다", en: "Chooses the focused item" })],
  radiogroup: [move("← → ↑ ↓", { ko: "항목 사이를 옮깁니다", en: "Moves between the items" }), move("Tab", { ko: "그룹에는 한 번만 멈춥니다", en: "Stops once on the group" })],
  tablist: [move("← →", { ko: "탭 사이를 옮깁니다", en: "Moves between the tabs" }), move("Home · End", { ko: "첫 탭과 마지막 탭으로 갑니다", en: "Goes to the first or last tab" })],
  tab: [move("Enter · Space", { ko: "초점이 있는 탭을 엽니다(수동 활성화일 때)", en: "Opens the focused tab (with manual activation)" })],
  tabpanel: [move("Tab", { ko: "탭 목록 바로 다음의 멈춤 자리입니다", en: "A tab stop right after the tab list" })],
  toolbar: [move("← → ↑ ↓", { ko: "방향에 따라 도구 사이를 옮깁니다", en: "Moves between the tools along its orientation" }), move("Home · End", { ko: "첫 도구와 마지막 도구로 갑니다", en: "Goes to the first or last tool" })],
  listbox: [move("↑ ↓", { ko: "항목을 옮깁니다", en: "Moves between the options" }), move("Enter", { ko: "고릅니다", en: "Chooses" }), move("Escape", { ko: "닫습니다", en: "Closes" })],
  option: [move("Enter", { ko: "초점이 있는 항목을 고릅니다", en: "Chooses the focused option" })],
  combobox: [move("↑ ↓", { ko: "목록을 열고 항목을 옮깁니다", en: "Opens the list and moves between options" }), move("Enter", { ko: "고릅니다", en: "Chooses" }), move("Escape", { ko: "닫습니다", en: "Closes" })],
  slider: [move("← → ↑ ↓", { ko: "한 단계씩 바꿉니다", en: "Changes it by one step" }), move("Home · End", { ko: "최솟값과 최댓값으로 갑니다", en: "Goes to the minimum or maximum" })],
  textbox: [move("Tab", { ko: "글자를 쓰는 곳이라 방향키는 글 안에서 움직입니다", en: "Text entry: the arrow keys move inside the text" })],
  dialog: [move("Escape", { ko: "닫습니다", en: "Closes it" }), move("Tab · Shift+Tab", { ko: "안에서 돕니다", en: "Cycles inside it" })],
  alertdialog: [move("Escape", { ko: "닫습니다", en: "Closes it" }), move("Tab · Shift+Tab", { ko: "안에서 돕니다", en: "Cycles inside it" })],
  navigation: [move("Tab", { ko: "안의 링크를 차례로 지납니다", en: "Passes through the links inside" })],
  status: [none("초점을 받지 않고, 글이 바뀌면 조용히 읽힙니다", "Takes no focus; a change of its text is announced politely")],
  alert: [none("초점을 받지 않고, 나타나면 바로 읽힙니다", "Takes no focus; it is announced at once when it appears")],
  img: [none("초점을 받지 않고, 대체 글로 읽힙니다", "Takes no focus; it is read by its text alternative")],
  progressbar: [none("초점을 받지 않고, 값으로 읽힙니다", "Takes no focus; it is read by its value")],
};

export const keysOf = (rows: readonly A11yRow[], override?: readonly KeyRow[]): KeyLine[] => {
  if (override) return override.map((row) => ({ role: "—", ...row }));
  const roles = [...new Set(rows.map((row) => row.role))];
  return roles.flatMap((role) => (ROLE_KEYS[role] ?? []).map((row) => ({ role, ...row })));
};
