import { useEffect, useRef } from "react";

import { paperError } from "./errors";

export const useNameWarning = (part: string, named: boolean, need = "an accessible name: pass aria-label or aria-labelledby."): void => {
  const checked = useRef(false);
  useEffect(() => {
    if (checked.current) return;
    checked.current = true;
    if (!named && process.env.NODE_ENV !== "production") {
      console.error(paperError(`${part} needs ${need}`).message);
    }
  }, [part, named, need]);
};
