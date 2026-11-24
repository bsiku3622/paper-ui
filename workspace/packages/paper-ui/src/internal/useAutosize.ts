import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from "react";

const useIsomorphicLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

export function fitHeight(element: HTMLTextAreaElement): void {
  // The auto height is the rows height, so scrollHeight is whichever is taller, the rows or the content.
  element.style.height = "auto";
  if (element.scrollHeight === 0) return;
  const style = getComputedStyle(element);
  const frame = style.boxSizing === "border-box" ? (parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.borderBottomWidth) || 0) : 0;
  element.style.height = `${element.scrollHeight + frame}px`;
}

export function useAutosize(ref: RefObject<HTMLTextAreaElement | null>, enabled: boolean, content: unknown, rows: number | undefined): () => void {
  const fit = useCallback(() => {
    if (ref.current) fitHeight(ref.current);
  }, [ref]);
  const wasEnabled = useRef(false);
  useIsomorphicLayoutEffect(() => {
    if (enabled) fit();
    else if (wasEnabled.current && ref.current) ref.current.style.height = "";
    wasEnabled.current = enabled;
  }, [enabled, fit, ref, content, rows]);
  useEffect(() => {
    const element = ref.current;
    if (!enabled || !element) return;
    let width = element.clientWidth;
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => {
      if (element.clientWidth === width) return;
      width = element.clientWidth;
      fit();
    });
    observer?.observe(element);
    const fonts = typeof document === "undefined" ? undefined : document.fonts;
    fonts?.addEventListener?.("loadingdone", fit);
    void fonts?.ready?.then(fit);
    return () => {
      observer?.disconnect();
      fonts?.removeEventListener?.("loadingdone", fit);
    };
  }, [enabled, fit, ref]);
  return fit;
}
