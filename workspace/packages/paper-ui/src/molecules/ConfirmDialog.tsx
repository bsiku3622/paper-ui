import { forwardRef, useEffect, useRef, useState, type ReactNode } from "react";

import { Button } from "../atoms/Button";
import { Dialog } from "../components/Dialog";
import { useMessages } from "../internal/locale";
import { useControllableState } from "../internal/useControllableState";
import type { DialogSize } from "../tokens";
import { Notice } from "./Notice";

export type ConfirmDialogProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  tone?: "default" | "danger";
  size?: DialogSize;
  onConfirm?: () => void | Promise<unknown>;
  errorText?: ReactNode | ((error: unknown) => ReactNode);
  children?: ReactNode;
  "data-testid"?: string;
};

type Failure = { error: unknown };

const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as { then?: unknown } | null | undefined)?.then === "function";

export const ConfirmDialog = forwardRef<HTMLDivElement, ConfirmDialogProps>(function ConfirmDialog(
  { open, defaultOpen, onOpenChange, trigger, title, description, confirmLabel, cancelLabel, tone = "default", size, onConfirm, errorText, children, ...rest },
  ref,
) {
  const messages = useMessages();
  const [isOpen, setOpen] = useControllableState({ value: open, defaultValue: defaultOpen ?? false, onChange: onOpenChange });
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const alive = useRef(true);
  const attempt = useRef(0);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const danger = tone === "danger";

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    if (isOpen) return;
    attempt.current += 1;
    setPending(false);
    setFailure(null);
  }, [isOpen]);

  const fail = (error: unknown) => {
    setPending(false);
    setFailure({ error });
  };

  const confirm = () => {
    if (pending) return;
    setFailure(null);
    let result: void | Promise<unknown>;
    try {
      result = onConfirm?.();
    } catch (error) {
      fail(error);
      return;
    }
    if (!isThenable(result)) {
      setOpen(false);
      return;
    }
    setPending(true);
    const mine = ++attempt.current;
    result.then(
      () => {
        if (!alive.current || attempt.current !== mine) return;
        setPending(false);
        setOpen(false);
      },
      (error: unknown) => {
        if (alive.current && attempt.current === mine) fail(error);
      },
    );
  };

  const failureText = failure === null ? null : typeof errorText === "function" ? errorText(failure.error) : (errorText ?? messages.confirmFailed);

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      {trigger}
      <Dialog.Content
        ref={ref}
        title={title}
        description={description}
        size={size}
        role={danger ? "alertdialog" : "dialog"}
        dismissable={pending ? false : undefined}
        keyboardDismissDisabled={pending}
        initialFocusRef={danger ? cancelRef : confirmRef}
        actions={
          <>
            <Button as={Dialog.Close} ref={cancelRef} variant="ghost" disabled={pending}>{cancelLabel ?? messages.confirmCancel}</Button>
            <Button ref={confirmRef} accent={danger ? "error" : "primary"} loading={pending} onClick={confirm}>{confirmLabel ?? messages.confirmConfirm}</Button>
          </>
        }
        {...rest}
      >
        {children}
        {failureText == null ? null : <Notice tone="error">{failureText}</Notice>}
      </Dialog.Content>
    </Dialog>
  );
});
