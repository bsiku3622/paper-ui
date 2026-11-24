export const hasTitle = (title: unknown): boolean => title != null && !(typeof title === "string" && title.trim() === "");
