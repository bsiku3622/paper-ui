import { useEffect } from "react";

import { THEME_ATTRIBUTE } from "@studio-baeks/paper-ui/theme-boot";

export const usePrintLight = (): void => {
  useEffect(() => {
    const root = document.documentElement;
    let before: string | null | undefined;
    const light = () => {
      if (before !== undefined) return;
      before = root.getAttribute(THEME_ATTRIBUTE);
      root.setAttribute(THEME_ATTRIBUTE, "light");
    };
    const restore = () => {
      if (before === undefined) return;
      if (before === null) root.removeAttribute(THEME_ATTRIBUTE);
      else root.setAttribute(THEME_ATTRIBUTE, before);
      before = undefined;
    };
    window.addEventListener("beforeprint", light);
    window.addEventListener("afterprint", restore);
    return () => {
      window.removeEventListener("beforeprint", light);
      window.removeEventListener("afterprint", restore);
      restore();
    };
  }, []);
};
