import { useEffect, useRef } from "react";

import { paperError } from "./errors";

export const useNameWarning = (part: string, named: boolean): void => {
  const checked = useRef(false);
  useEffect(() => {
    if (checked.current) return;
    checked.current = true;
    if (!named && process.env.NODE_ENV !== "production") {
      console.error(paperError(`${part} needs an accessible name: pass aria-label or aria-labelledby.`).message);
    }
  }, [part, named]);
};
