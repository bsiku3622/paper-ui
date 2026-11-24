import { forwardRef, useId, type ElementType, type HTMLAttributes, type ReactNode, type RefObject } from "react";

import { IconButton } from "../atoms/IconButton";
import { hasTitle } from "../internal/hasTitle";
import { joinClass } from "../internal/joinClass";
import { useMessages } from "../internal/locale";
import { registerPart } from "../internal/render-target";
import { useNameWarning } from "../internal/useNameWarning";
import { Floating, type FloatingProps } from "../primitives/float/Floating";
import { Icon } from "../primitives/Icon";
import { Inline } from "../primitives/layout/Inline";
import { Stack } from "../primitives/layout/Stack";
import { Surface } from "../primitives/paint/Surface";
import { Text } from "../primitives/Text";
import type { DialogSize } from "../tokens";
import { dialogActionsStack, dialogSize, dialogTitleRow, dialogUnderlay } from "./Dialog.css";

export type DialogProps = FloatingProps;

export type DialogActionsLayout = "row" | "stack";

export type DialogContentProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "title" | "children" | "role" | "id"> & {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  actionsLayout?: DialogActionsLayout;
  closeButton?: boolean;
  closeLabel?: string;
  size?: DialogSize;
  role?: "dialog" | "alertdialog";
  dismissable?: boolean;
  keyboardDismissDisabled?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
  children?: ReactNode;
  className?: string;
  "data-testid"?: string;
};

const CLOSE_PATH = "M6 6l12 12M18 6 6 18";

const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent(
  { title, description, actions, actionsLayout = "row", closeButton = false, closeLabel, size = "sm", role = "dialog", dismissable, keyboardDismissDisabled, initialFocusRef, children, className, ...rest },
  ref,
) {
  const titleId = useId();
  const descriptionId = useId();
  const messages = useMessages();
  useNameWarning("Dialog", hasTitle(title), "a title: the title names the dialog.");
  return (
    <Floating.Content
      as={Surface}
      ref={ref}
      presentation="modal"
      role={role}
      dismissable={dismissable}
      keyboardDismissDisabled={keyboardDismissDisabled}
      initialFocusRef={initialFocusRef}
      underlayClassName={dialogUnderlay}
      fill="raised"
      radius="lg"
      padding="xl"
      aria-labelledby={titleId}
      aria-describedby={description == null ? undefined : descriptionId}
      className={joinClass(dialogSize[size], className)}
      {...rest}
    >
      <Stack gap="lg">
        <Stack gap="xs">
          <Inline justify="between" align="center" gap="md">
            <Text id={titleId} as="h2" variant="title" className={dialogTitleRow}>{title}</Text>
            {closeButton ? (
              <IconButton as={Floating.Close} aria-label={closeLabel ?? messages.close} variant="ghost" size="sm">
                <Icon><path d={CLOSE_PATH} /></Icon>
              </IconButton>
            ) : null}
          </Inline>
          {description == null ? null : <Text id={descriptionId} ink="secondary">{description}</Text>}
        </Stack>
        {children}
        {actions == null ? null : actionsLayout === "stack" ? (
          <Stack gap="sm" className={dialogActionsStack}>{actions}</Stack>
        ) : (
          <Inline justify="end" gap="sm" wrap>{actions}</Inline>
        )}
      </Stack>
    </Floating.Content>
  );
});

// Distinct components, so a part has the Dialog's name wherever it is printed.
type PartProps = Record<string, unknown> & { as?: ElementType };
const DialogTrigger = registerPart(forwardRef<HTMLButtonElement, PartProps>(function DialogTrigger(props, ref) {
  return <Floating.Trigger ref={ref} {...props} />;
})) as typeof Floating.Trigger;
const DialogClose = registerPart(forwardRef<HTMLButtonElement, PartProps>(function DialogClose(props, ref) {
  return <Floating.Close ref={ref} {...props} />;
})) as typeof Floating.Close;

function DialogRoot(props: DialogProps) {
  return <Floating {...props} />;
}

export const Dialog = Object.assign(DialogRoot, { Trigger: DialogTrigger, Content: DialogContent, Close: DialogClose });
