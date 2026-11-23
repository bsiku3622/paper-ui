import { I18nProvider } from "@react-aria/i18n";
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefCallback } from "react";

import { directionOf, localeDirection, type Direction } from "../direction";

// Forcing the script is the only way to flip React Aria's direction while keeping the language, so numbering and names stay the locale's own.
const withDirection = (locale: string, direction: Direction): string => {
  try {
    return new Intl.Locale(locale, { script: direction === "rtl" ? "Arab" : "Latn" }).toString();
  } catch {
    return locale;
  }
};

// Reads the direction the box really stands in after each render, so a `dir` ancestor outranks the locale's own.
export function useSubtreeDirection(): [Direction | null, RefCallback<HTMLElement>] {
  const [direction, setDirection] = useState<Direction | null>(null);
  const box = useRef<HTMLElement | null>(null);
  const detect = useCallback((element: HTMLElement | null) => {
    box.current = element;
    if (element) setDirection(directionOf(element));
  }, []);
  useEffect(() => detect(box.current));
  return [direction, detect];
}

// Tells React Aria which locale the page is in, so its direction-aware behaviour follows the page and not the browser's language.
export function LocaleHost({ locale, direction, children }: { locale: string; direction?: Direction | null; children: ReactNode }) {
  const own = direction && direction !== localeDirection(locale) ? withDirection(locale, direction) : locale;
  return <I18nProvider locale={own}>{children}</I18nProvider>;
}
