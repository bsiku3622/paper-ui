import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, version, type FocusEvent, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";

import { Button } from "../atoms/Button";
import { IconButton } from "../atoms/IconButton";
import { paperError } from "../internal/errors";
import { joinClass } from "../internal/joinClass";
import { useMessages } from "../internal/locale";
import { announce } from "../primitives/a11y/LiveRegion";
import { Portal } from "../primitives/a11y/Portal";
import { VisuallyHidden } from "../primitives/a11y/VisuallyHidden";
import { Icon } from "../primitives/Icon";
import { Surface } from "../primitives/paint/Surface";
import { Text } from "../primitives/Text";
import { MOTION, VALUE_ATTRIBUTE, type NoticeTone, type Status } from "../tokens";
import { presence } from "../styles/motion.css";
import { toastBody, toastCard, toastEnd, toastIcon, toastPlacement, toastRegion } from "./Toast.css";

export type ToastPlacement = "bottom" | "bottom-end";

export type ToastAction = { label: ReactNode; onSelect: () => void };

export type ToastOptions = {
  tone?: NoticeTone;
  action?: ToastAction;
  duration?: number | null;
  id?: string;
};

export type ToastFunction = {
  (message: ReactNode, options?: ToastOptions): string;
  dismiss: (id?: string) => void;
  clear: () => void;
};

export type ToastProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "style" | "children" | "role" | "aria-label"> & {
  placement?: ToastPlacement;
  max?: number;
  duration?: number | null;
  label?: string;
  dismissLabel?: string;
  children?: ReactNode;
  className?: string;
  "data-testid"?: string;
};

const GLYPHS = {
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  success: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12.5 2.5 2.5 4.5-5" />
    </>
  ),
  warning: (
    <>
      <path d="M12 4 3 20h18z" />
      <path d="M12 10v4M12 17h.01" />
    </>
  ),
  error: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16h.01" />
    </>
  ),
} as const satisfies Record<Status, ReactNode>;

const CLOSE_PATH = "M6 6l12 12M18 6 6 18";
const TONE_MESSAGE = { info: "noticeInfo", success: "noticeSuccess", warning: "noticeWarning", error: "noticeError" } as const;
const DEFAULT_DURATION = 5000;
const DEFAULT_MAX = 3;
const EXIT_MS = Number.parseFloat(MOTION.exit.duration);
const INERT = Number.parseInt(version, 10) >= 19 ? true : "";

type Entry = {
  id: string;
  rev: number;
  message: ReactNode;
  tone: NoticeTone;
  action: ToastAction | undefined;
  duration: number | null;
  leaving: boolean;
};

const ToastContext = createContext<ToastFunction | null>(null);

export function useToast(): ToastFunction {
  const toast = useContext(ToastContext);
  if (toast === null) throw paperError("useToast needs a <Toast> above it.");
  return toast;
}

const subscribeToVisibility = (notify: () => void): (() => void) => {
  document.addEventListener("visibilitychange", notify);
  return () => document.removeEventListener("visibilitychange", notify);
};
const useDocumentHidden = (): boolean =>
  useSyncExternalStore(subscribeToVisibility, () => document.visibilityState === "hidden", () => false);

type ItemProps = {
  entry: Entry;
  dismissLabel: string;
  onDismiss: (id: string) => void;
  onRemove: (id: string) => void;
};

function ToastItem({ entry, dismissLabel, onDismiss, onRemove }: ItemProps) {
  const { id, rev, tone, leaving, duration } = entry;
  const messages = useMessages();
  const cardRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const returnTo = useRef<Element | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const hidden = useDocumentHidden();
  const paused = hovered || focused || hidden;
  const toneWord = tone === "neutral" ? undefined : messages[TONE_MESSAGE[tone]];

  const left = useRef(duration);
  const seen = useRef(rev);
  useEffect(() => {
    if (seen.current !== rev) {
      seen.current = rev;
      left.current = duration;
    }
    const remaining = left.current;
    if (leaving || paused || remaining === null) return;
    const started = performance.now();
    const timer = setTimeout(() => onDismiss(id), remaining);
    return () => {
      clearTimeout(timer);
      left.current = Math.max(0, remaining - (performance.now() - started));
    };
  }, [id, rev, duration, leaving, paused, onDismiss]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => onRemove(id), EXIT_MS);
    return () => clearTimeout(timer);
  }, [id, rev, leaving, onRemove]);

  const announced = useRef("");
  useEffect(() => {
    const text = bodyRef.current?.textContent?.trim();
    const key = `${rev}:${tone}:${toneWord}`;
    if (!text || announced.current === key) return;
    announced.current = key;
    announce(toneWord ? `${toneWord}: ${text}` : text, { politeness: tone === "error" ? "assertive" : "polite" });
  }, [rev, tone, toneWord]);

  const release = () => {
    const card = cardRef.current;
    if (card?.contains(card.ownerDocument.activeElement) && returnTo.current instanceof HTMLElement && returnTo.current.isConnected) returnTo.current.focus();
  };
  useLayoutEffect(() => {
    if (leaving) release();
  }, [leaving]);
  const dismiss = () => {
    release();
    onDismiss(id);
  };
  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) returnTo.current = event.relatedTarget;
    setFocused(true);
  };
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    dismiss();
  };

  return (
    <Surface
      ref={cardRef}
      fill="raised"
      radius="md"
      border
      elevation="toast"
      padding="md"
      {...{ [VALUE_ATTRIBUTE.presence]: leaving ? "exiting" : "entering" }}
      {...(leaving ? ({ inert: INERT, "aria-hidden": true } as HTMLAttributes<HTMLElement>) : undefined)}
      className={joinClass(toastCard, presence.surface)}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
    >
      {tone === "neutral" ? null : (
        <span className={toastIcon} aria-hidden="true">
          <Icon size="body" ink={tone}>{GLYPHS[tone]}</Icon>
        </span>
      )}
      <div className={toastBody}>
        {toneWord ? <VisuallyHidden>{toneWord}: </VisuallyHidden> : null}
        <Text as="div" ref={bodyRef}>{entry.message}</Text>
      </div>
      <div className={toastEnd}>
        {entry.action ? (
          <Button
            size="xs"
            variant="ghost"
            shape="rounded"
            onClick={() => {
              entry.action?.onSelect();
              dismiss();
            }}
          >
            {entry.action.label}
          </Button>
        ) : null}
        <IconButton size="xs" variant="ghost" shape="rounded" aria-label={dismissLabel} onClick={dismiss}>
          <Icon><path d={CLOSE_PATH} /></Icon>
        </IconButton>
      </div>
    </Surface>
  );
}

export function Toast({ placement = "bottom-end", max = DEFAULT_MAX, duration = DEFAULT_DURATION, label, dismissLabel, children, className, ...rest }: ToastProps) {
  const messages = useMessages();
  const [entries, setEntries] = useState<readonly Entry[]>([]);
  const counter = useRef(0);
  const limit = useRef(max);
  const fallback = useRef(duration);
  limit.current = max;
  fallback.current = duration;

  const api = useMemo<ToastFunction>(() => {
    const leave = (list: readonly Entry[], match: (entry: Entry) => boolean) => list.map((entry) => (match(entry) ? { ...entry, leaving: true } : entry));
    const toast = (message: ReactNode, { tone = "neutral", action, duration: own, id }: ToastOptions = {}): string => {
      const key = id ?? `toast-${++counter.current}`;
      const timeout = own !== undefined ? own : action ? null : fallback.current;
      setEntries((list) => {
        const index = list.findIndex((entry) => entry.id === key);
        const next: Entry = { id: key, rev: index < 0 ? 0 : list[index]!.rev + 1, message, tone, action, duration: timeout, leaving: false };
        let kept = index < 0 ? [...list, next] : list.map((entry, at) => (at === index ? next : entry));
        const live = kept.filter((entry) => !entry.leaving);
        const surplus = live.slice(0, Math.max(0, live.length - Math.max(1, limit.current))).map((entry) => entry.id);
        if (surplus.length > 0) kept = leave(kept, (entry) => surplus.includes(entry.id));
        return kept;
      });
      return key;
    };
    toast.dismiss = (id?: string) => {
      setEntries((list) => {
        const target = id ?? [...list].reverse().find((entry) => !entry.leaving)?.id;
        return target === undefined ? list : leave(list, (entry) => entry.id === target);
      });
    };
    toast.clear = () => setEntries((list) => leave(list, () => true));
    return toast;
  }, []);

  const dismiss = useCallback((id: string) => api.dismiss(id), [api]);
  const remove = useCallback((id: string) => setEntries((list) => list.filter((entry) => entry.id !== id || !entry.leaving)), []);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {entries.length === 0 ? null : (
        <Portal>
          <div {...rest} role="region" aria-label={label ?? messages.toastRegion} className={joinClass(toastRegion, toastPlacement[placement], className)}>
            {entries.map((entry) => (
              <ToastItem key={entry.id} entry={entry} dismissLabel={dismissLabel ?? messages.toastDismiss} onDismiss={dismiss} onRemove={remove} />
            ))}
          </div>
        </Portal>
      )}
    </ToastContext.Provider>
  );
}
