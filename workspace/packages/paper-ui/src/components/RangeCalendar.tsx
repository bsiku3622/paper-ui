import { forwardRef, useContext, useRef, type ForwardedRef } from "react";

import { useAriaRangeCalendar, type DateRange } from "../internal/aria/calendar";
import { LocaleHost, useSubtreeDirection } from "../internal/aria/i18n";
import { useLocale } from "../internal/locale";
import { useMergedRef } from "../internal/refs";
import { useControlShape } from "../primitives/control/shape";
import type { ControlShape } from "../tokens";
import { CalendarPick, CalendarView, type CalendarProps } from "./Calendar";

export type DateRangeValue = DateRange;

export type RangeCalendarProps = Omit<CalendarProps, "value" | "defaultValue" | "onValueChange"> & {
  value?: DateRangeValue | null;
  defaultValue?: DateRangeValue | null;
  onValueChange?: (value: DateRangeValue | null) => void;
};

type BodyProps = Omit<RangeCalendarProps, "shape"> & { shape: ControlShape; forwardedRef: ForwardedRef<HTMLDivElement> };

function RangeCalendarBody({ forwardedRef, value, defaultValue, onValueChange, min, max, isDateUnavailable, firstDayOfWeek, marked, size = "xs", shape, disabled, focusOnMount, className, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby, ...rest }: BodyProps) {
  const locale = useLocale();
  const onPick = useContext(CalendarPick) ?? undefined;
  const root = useRef<HTMLDivElement>(null);
  const setRoot = useMergedRef(forwardedRef, root);
  const calendar = useAriaRangeCalendar({ value, defaultValue, onValueChange, min, max, isDateUnavailable, firstDayOfWeek, onPick, disabled, autoFocus: focusOnMount, locale, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby }, root);
  return <CalendarView calendar={calendar} marked={marked} size={size} shape={shape} disabled={disabled} className={className} forwardedRef={setRoot} rest={rest} />;
}

export const RangeCalendar = forwardRef<HTMLDivElement, RangeCalendarProps>(function RangeCalendar({ shape, ...props }, ref) {
  const locale = useLocale();
  const frameShape = useControlShape(shape, "rounded");
  const [direction, detect] = useSubtreeDirection();
  const setRef = useMergedRef(ref, detect);
  return (
    <LocaleHost locale={locale} direction={direction}>
      <RangeCalendarBody {...props} shape={frameShape} forwardedRef={setRef} />
    </LocaleHost>
  );
});
