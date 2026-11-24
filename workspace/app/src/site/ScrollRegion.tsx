import { createElement, useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";

import { useWords, type Bilingual } from "./locale";

export const SCROLL_HINT: Bilingual = { ko: "가로로 스크롤", en: "scrolls sideways" };

type ScrollRegionProps = { label: string; as?: "div" | "pre"; children: ReactNode } & Omit<HTMLAttributes<HTMLElement>, "role" | "tabIndex" | "aria-label">;

export const ScrollRegion = ({ label, as = "div", children, ...rest }: ScrollRegionProps) => {
  const box = useRef<HTMLElement>(null);
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const measure = () => setOverflows(element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, []);
  const named = overflows ? { tabIndex: 0, role: "region", "aria-label": label } : {};
  return createElement(as, { ref: box, ...rest, ...named }, children);
};

export const useScrollLabel = (name: Bilingual) => {
  const hint = useWords(SCROLL_HINT);
  return `${useWords(name)} (${hint})`;
};
