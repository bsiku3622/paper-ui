import { useCalendar, useCalendarCell, useCalendarGrid, useRangeCalendar } from "@react-aria/calendar";
import { GregorianCalendar, createCalendar, getLocalTimeZone, parseDate, toCalendar, isSameMonth, today, type CalendarDate } from "@internationalized/date";
import { useCalendarState, useRangeCalendarState, type CalendarState, type RangeCalendarState } from "@react-stately/calendar";
import { useEffect, useMemo, useRef, type HTMLAttributes, type RefObject } from "react";
import { paperError } from "../errors";
import type { Weekday } from "../../tokens";

export type CalendarOptions = {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  min?: string;
  max?: string;
  isDateUnavailable?: (date: string) => boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  firstDayOfWeek?: Weekday;
  onPick?: () => void;
  locale: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

export type DateRange = { start: string; end: string };

export type RangeCalendarOptions = Omit<CalendarOptions, "value" | "defaultValue" | "onValueChange"> & {
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onValueChange?: (value: DateRange | null) => void;
};

export type CalendarPage = {
  label: string;
  disabled: boolean;
  go: () => void;
  onFocusChange: (focused: boolean) => void;
};

export type AriaCalendar = {
  rootProps: HTMLAttributes<HTMLElement>;
  gridProps: HTMLAttributes<HTMLElement>;
  headerProps: HTMLAttributes<HTMLElement>;
  title: string;
  previous: CalendarPage;
  next: CalendarPage;
  weekdays: string[];
  weeks: (string | null)[][];
  range: DateRange | null;
  state: CalendarState | RangeCalendarState;
};

const gregorian = new GregorianCalendar();

const sameDate = (a: CalendarDate | null, b: CalendarDate | null): boolean => (a === null || b === null ? a === b : a.compare(b) === 0);

export const toIso = (date: CalendarDate): string => toCalendar(date, gregorian).toString();

export const parseIso = (iso: string | null | undefined): CalendarDate | null => {
  if (!iso) return null;
  try {
    return parseDate(iso);
  } catch {
    return null;
  }
};

// Date.UTC maps the years 0 to 99 onto 1900 to 1999, so the year goes in through setUTCFullYear.
export const utcDayOf = (date: CalendarDate): Date => {
  const day = new Date(0);
  day.setUTCFullYear(date.year, date.month - 1, date.day);
  return day;
};

export const parseRangeValue = (range: DateRange | null | undefined): { start: CalendarDate; end: CalendarDate } | null => {
  const start = parseIso(range?.start);
  const end = parseIso(range?.end);
  if (!start || !end) return null;
  return start.compare(end) <= 0 ? { start, end } : { start: end, end: start };
};

export function useCalendarLimits(min: string | undefined, max: string | undefined): { minValue: CalendarDate | null; maxValue: CalendarDate | null } {
  const minValue = parseIso(min);
  const maxValue = parseIso(max);
  const inverted = minValue !== null && maxValue !== null && minValue.compare(maxValue) > 0;
  useEffect(() => {
    if (inverted && process.env.NODE_ENV !== "production") console.error(paperError("A Calendar min is after its max; both are ignored.").message);
  }, [inverted]);
  return inverted ? { minValue: null, maxValue: null } : { minValue, maxValue };
}

export function useAriaCalendar({ value, defaultValue, onValueChange, min, max, isDateUnavailable, disabled, autoFocus, firstDayOfWeek, onPick, locale, ...labels }: CalendarOptions): AriaCalendar {
  const limits = useCalendarLimits(min, max);
  const chosen = useRef<CalendarDate | null>(null);
  const controlled = value === undefined ? undefined : parseIso(value);
  const state = useCalendarState({
    locale,
    createCalendar,
    ...(value === undefined ? {} : { value: controlled ?? null }),
    ...(defaultValue === undefined ? {} : { defaultValue: parseIso(defaultValue) }),
    onChange: (next) => {
      if (!sameDate(next as CalendarDate | null, chosen.current)) onValueChange?.(next ? toIso(next as CalendarDate) : null);
      onPick?.();
    },
    ...limits,
    isDateUnavailable: isDateUnavailable ? (date) => isDateUnavailable(toIso(date as CalendarDate)) : undefined,
    isDisabled: disabled,
    autoFocus,
    firstDayOfWeek,
  });
  chosen.current = state.value as CalendarDate | null;
  const { calendarProps, prevButtonProps, nextButtonProps, title } = useCalendar({ ...labels, isDisabled: disabled }, state);
  return useAssembled(state, calendarProps, prevButtonProps, nextButtonProps, title, null, firstDayOfWeek);
}

export function useAriaRangeCalendar({ value, defaultValue, onValueChange, min, max, isDateUnavailable, disabled, autoFocus, firstDayOfWeek, onPick, locale, ...labels }: RangeCalendarOptions, ref: RefObject<HTMLElement | null>): AriaCalendar {
  const limits = useCalendarLimits(min, max);
  const chosen = useRef<{ start: CalendarDate; end: CalendarDate } | null>(null);
  const state = useRangeCalendarState({
    locale,
    createCalendar,
    ...(value === undefined ? {} : { value: parseRangeValue(value) }),
    ...(defaultValue === undefined ? {} : { defaultValue: parseRangeValue(defaultValue) }),
    onChange: (next) => {
      const range = next ? { start: next.start as CalendarDate, end: next.end as CalendarDate } : null;
      const unchanged = range === null ? chosen.current === null : chosen.current !== null && sameDate(range.start, chosen.current.start) && sameDate(range.end, chosen.current.end);
      if (!unchanged) onValueChange?.(range ? { start: toIso(range.start), end: toIso(range.end) } : null);
      onPick?.();
    },
    ...limits,
    isDateUnavailable: isDateUnavailable ? (date) => isDateUnavailable(toIso(date as CalendarDate)) : undefined,
    isDisabled: disabled,
    autoFocus,
    firstDayOfWeek,
  });
  chosen.current = state.value as { start: CalendarDate; end: CalendarDate } | null;
  const { calendarProps, prevButtonProps, nextButtonProps, title } = useRangeCalendar({ ...labels, isDisabled: disabled }, state, ref);
  const shown = state.highlightedRange;
  return useAssembled(state, calendarProps, prevButtonProps, nextButtonProps, title, shown ? { start: toIso(shown.start as CalendarDate), end: toIso(shown.end as CalendarDate) } : null, firstDayOfWeek);
}

type ButtonProps = ReturnType<typeof useCalendar>["prevButtonProps"];

function useAssembled(state: CalendarState | RangeCalendarState, calendarProps: object, prevButtonProps: ButtonProps, nextButtonProps: ButtonProps, title: string, range: DateRange | null, firstDayOfWeek: Weekday | undefined): AriaCalendar {
  const { gridProps, headerProps, weekDays, weeksInMonth } = useCalendarGrid({ weekdayStyle: "short", firstDayOfWeek }, state);
  const month = state.visibleRange.start;
  const weeks = Array.from({ length: weeksInMonth }, (_, index) =>
    state.getDatesInWeek(index).map((date) => (date && isSameMonth(date, month) ? toIso(date as CalendarDate) : null)),
  );
  const page = (props: ButtonProps): CalendarPage => ({
    label: props["aria-label"] ?? "",
    disabled: props.isDisabled === true,
    go: () => props.onPress?.({} as never),
    onFocusChange: (focused) => props.onFocusChange?.(focused),
  });
  return {
    rootProps: calendarProps as HTMLAttributes<HTMLElement>,
    gridProps: gridProps as HTMLAttributes<HTMLElement>,
    headerProps: headerProps as HTMLAttributes<HTMLElement>,
    title,
    previous: page(prevButtonProps),
    next: page(nextButtonProps),
    weekdays: weekDays,
    weeks,
    range,
    state,
  };
}

export type AriaCalendarCell = {
  cellProps: HTMLAttributes<HTMLElement>;
  buttonProps: HTMLAttributes<HTMLElement>;
  label: string;
  isPressed: boolean;
  isSelected: boolean;
  isDisabled: boolean;
  isToday: boolean;
};

export function useAriaCalendarCell({ state }: Pick<AriaCalendar, "state">, iso: string, ref: RefObject<HTMLElement | null>): AriaCalendarCell {
  const date = useMemo(() => toCalendar(parseDate(iso), state.visibleRange.start.calendar), [iso, state.visibleRange.start.calendar]);
  const cell = useCalendarCell({ date }, state, ref);
  const zone = state.timeZone ?? getLocalTimeZone();
  return {
    cellProps: cell.cellProps as HTMLAttributes<HTMLElement>,
    buttonProps: cell.buttonProps as HTMLAttributes<HTMLElement>,
    label: cell.formattedDate,
    isPressed: cell.isPressed,
    isSelected: cell.isSelected,
    isDisabled: cell.isDisabled || cell.isUnavailable,
    isToday: date.compare(today(zone)) === 0,
  };
}
