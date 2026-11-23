import { useEffect, useRef, type RefObject } from "react";

export function useFormReset(control: RefObject<{ form: HTMLFormElement | null } | null>, onReset: () => void, enabled = true): void {
  const latest = useRef(onReset);
  latest.current = onReset;
  useEffect(() => {
    const owner = control.current?.form;
    if (!enabled || !owner) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // A form resets its controls after its reset event, so the value is read once that has happened.
    const listener = () => {
      timer = setTimeout(() => latest.current());
    };
    owner.addEventListener("reset", listener);
    return () => {
      owner.removeEventListener("reset", listener);
      clearTimeout(timer);
    };
  }, [control, enabled]);
}
