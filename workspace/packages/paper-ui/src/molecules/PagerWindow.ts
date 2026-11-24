export type PagerItem = number | "gap";

const range = (from: number, to: number): number[] => Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index);

export function pageWindow(page: number, pages: number, siblings = 1, boundary = 1): PagerItem[] {
  const total = Math.max(1, Math.floor(pages));
  const around = Math.max(0, Math.floor(siblings));
  const edge = Math.max(1, Math.floor(boundary));
  const current = Math.min(total, Math.max(1, Math.floor(page)));
  const slots = 2 * around + 2 * edge + 3;
  if (total <= slots) return range(1, total);

  const start = range(1, edge);
  const end = range(total - edge + 1, total);
  const first = Math.max(Math.min(current - around, total - edge - around * 2 - 1), edge + 2);
  const last = Math.min(Math.max(current + around, edge + around * 2 + 2), total - edge - 1);
  return [
    ...start,
    first > edge + 2 ? "gap" : edge + 1,
    ...range(first, last),
    last < total - edge - 1 ? "gap" : total - edge,
    ...end,
  ];
}
