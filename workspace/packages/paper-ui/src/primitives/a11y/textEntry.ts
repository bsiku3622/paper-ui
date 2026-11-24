const NON_TEXT_INPUTS = new Set(["button", "checkbox", "color", "file", "hidden", "image", "radio", "range", "reset", "submit"]);
const TEXT_ROLES = new Set(["textbox", "searchbox", "combobox", "spinbutton"]);

export function isTextEntryTarget(target: EventTarget | null): boolean {
  const node = target as Node | null;
  const element = node === null ? null : node.nodeType === 1 ? (node as Element) : node.nodeType === 3 ? node.parentElement : null;
  if (element === null) return false;
  const tag = element.tagName.toLowerCase();
  if (tag === "textarea" || tag === "select" || tag === "input") {
    const field = element as HTMLInputElement;
    if (field.disabled || (tag !== "select" && field.readOnly)) return false;
    return tag !== "input" || !NON_TEXT_INPUTS.has((field.getAttribute("type") ?? "text").toLowerCase());
  }
  if (element.getAttribute("disabled") !== null || element.getAttribute("aria-disabled") === "true") return false;
  const editable = element.closest("[contenteditable]");
  if (editable !== null && editable.getAttribute("contenteditable")?.toLowerCase() !== "false") return true;
  return TEXT_ROLES.has(element.getAttribute("role")?.toLowerCase() ?? "");
}
