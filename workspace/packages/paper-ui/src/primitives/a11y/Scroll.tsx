import { createElement, forwardRef, useEffect, useRef, useState, type ElementType, type HTMLAttributes, type RefObject } from "react";

import { joinClass } from "../../internal/joinClass";
import { stateAttributes } from "../../tokens";
import { mergeProps, mergeRefs } from "../composition";
import { useFocusRing } from "./focus";
import { scrollBox } from "./Scroll.css";

export type OverflowingOptions = RefObject<HTMLElement | null>;
export type OverflowingResult = boolean;

export function useOverflowing(box: OverflowingOptions): OverflowingResult {
  const [overflowing, setOverflowing] = useState(false);
  useEffect(() => {
    const element = box.current;
    if (element === null || typeof ResizeObserver === "undefined") return;
    let live = true;
    const measure = () => {
      if (live) setOverflowing(element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    measure();
    document.fonts?.ready.then(measure);
    return () => {
      live = false;
      observer.disconnect();
    };
  }, [box]);
  return overflowing;
}

export type ScrollProps = Omit<HTMLAttributes<HTMLElement>, "role" | "aria-label" | "aria-labelledby"> & {
  as?: ElementType;
  label: string;
};

export const Scroll = forwardRef<HTMLElement, ScrollProps>(function Scroll({ as = "div", label, className, ...rest }, ref) {
  const box = useRef<HTMLElement>(null);
  const overflowing = useOverflowing(box);
  const { focusProps, isFocusVisible } = useFocusRing();
  return createElement(as, {
    ...mergeProps(rest, focusProps, stateAttributes({ focusVisible: isFocusVisible }), overflowing ? { tabIndex: 0, role: "region", "aria-label": label } : null),
    ref: mergeRefs(box, ref),
    className: joinClass(scrollBox, className),
  });
});
