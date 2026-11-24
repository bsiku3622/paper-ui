import { createContext, forwardRef, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, type AriaAttributes, type HTMLAttributes, type ReactNode } from "react";

import { paperError } from "../../internal/errors";
import { joinClass } from "../../internal/joinClass";
import { VALUE_ATTRIBUTE, stateAttributes, type Status } from "../../tokens";
import { usePortalDepth } from "../a11y/Portal";
import { Text } from "../Text";
import { formField, formFieldRequired } from "./FormField.css";

const useIsomorphicLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

type FormFieldControlProps = {
  id: string;
  disabled?: true;
  required?: true;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

type FormFieldContextValue = {
  controlProps: FormFieldControlProps;
  invalid: boolean;
  claim: () => () => void;
  portalDepth: number;
  labelId?: string;
};
const FormFieldContext = createContext<FormFieldContextValue | null>(null);

// A portal between them cuts it: a control in a panel opened from a field is not that field's, though React context crosses the portal.
const useFieldAround = (): FormFieldContextValue | null => {
  const field = useContext(FormFieldContext);
  const portalDepth = usePortalDepth();
  return field?.portalDepth === portalDepth ? field : null;
};

export type FormFieldOptions = {
  id?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  description?: ReactNode;
  error?: ReactNode;
  "aria-describedby"?: string;
};
const part = (name: "label" | "description" | "error") => ({ [VALUE_ATTRIBUTE.part]: name });
const hasContent = (value: ReactNode) => value !== undefined && value !== null && value !== false && value !== "";
const joinIds = (...lists: Array<string | undefined>) => [...new Set(lists.filter(Boolean).flatMap((list) => list!.split(/\s+/)))].join(" ") || undefined;

export function useFormField({ id, disabled = false, required = false, invalid = false, description, error, "aria-describedby": describedBy }: FormFieldOptions = {}) {
  const generatedId = useId();
  const controlId = id ?? `pui-field-${generatedId}`;
  const descriptionId = `${controlId}-description`;
  const errorId = `${controlId}-error`;
  const ids = joinIds(describedBy, hasContent(description) ? descriptionId : undefined, invalid && hasContent(error) ? errorId : undefined);
  const controlProps = useMemo<FormFieldControlProps>(() => ({
    id: controlId,
    ...(disabled && { disabled: true as const }),
    ...(required && { required: true as const }),
    ...(invalid && { "aria-invalid": true as const }),
    ...(ids && { "aria-describedby": ids }),
  }), [controlId, disabled, required, invalid, ids]);
  return {
    controlProps,
    labelProps: { htmlFor: controlId, id: `${controlId}-label` },
    descriptionProps: { id: descriptionId },
    errorProps: { id: errorId },
  };
}
export type FormFieldResult = ReturnType<typeof useFormField>;

export type FormFieldControlOptions = {
  id?: string;
  disabled?: boolean;
  required?: boolean;
  "aria-invalid"?: AriaAttributes["aria-invalid"];
  "aria-describedby"?: string;
  status?: Status;
};
export type FormFieldControlResult = {
  controlProps: {
    id?: string;
    disabled?: true;
    required?: true;
    "aria-invalid"?: AriaAttributes["aria-invalid"];
    "aria-describedby"?: string;
  };
  isInvalid: boolean;
  visualStatus: Status | undefined;
  isInField: boolean;
};

export function useFormFieldControl({ id, disabled, required, "aria-invalid": explicit, "aria-describedby": describedBy, status }: FormFieldControlOptions = {}): FormFieldControlResult {
  const field = useFieldAround();
  const claim = field?.claim;
  const own = field?.controlProps;
  const mismatch = id !== undefined && own !== undefined && id !== own.id;
  useIsomorphicLayoutEffect(() => (claim ? claim() : undefined), [claim]);
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && mismatch) console.error(paperError(`A control inside a FormField takes the field's id (${own?.id}); its own id "${id}" is ignored.`).message);
  }, [mismatch, own?.id, id]);
  const isDisabled = disabled || own?.disabled;
  const isRequired = required || own?.required;
  const ids = joinIds(describedBy, own?.["aria-describedby"]);
  const invalid = explicit ?? (status === "error" || field?.invalid ? true : undefined);
  const isInvalid = invalid !== undefined && invalid !== false && invalid !== "false";
  const controlId = own?.id ?? id;
  return {
    controlProps: {
      ...(controlId !== undefined && { id: controlId }),
      ...(isDisabled && { disabled: true as const }),
      ...(isRequired && { required: true as const }),
      ...(invalid !== undefined && { "aria-invalid": invalid }),
      ...(ids && { "aria-describedby": ids }),
    },
    isInvalid,
    visualStatus: isInvalid ? "error" : status,
    isInField: field !== null,
  };
}

export type FormFieldGroupOptions = {
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: AriaAttributes["aria-invalid"];
};

// A group control (a radiogroup) has no native label or validity to point a field at, so the field's label, description and invalid state reach it as aria.
export function useFormFieldGroup({ "aria-label": label, "aria-labelledby": labelledBy, "aria-describedby": describedBy, "aria-invalid": explicit }: FormFieldGroupOptions = {}): Omit<FormFieldGroupOptions, "aria-label"> {
  const field = useFieldAround();
  const labelled = labelledBy ?? (label === undefined ? field?.labelId : undefined);
  const ids = joinIds(describedBy, field?.controlProps["aria-describedby"]);
  const invalid = explicit ?? (field?.invalid ? true : undefined);
  return {
    ...(labelled !== undefined && { "aria-labelledby": labelled }),
    ...(ids && { "aria-describedby": ids }),
    ...(invalid !== undefined && { "aria-invalid": invalid }),
  };
}

export function FormFieldScope({ controlProps, invalid = false, labelId, children }: { controlProps: FormFieldControlProps; invalid?: boolean; labelId?: string; children: ReactNode }) {
  const claimed = useRef(0);
  const claim = useCallback(() => {
    claimed.current += 1;
    if (process.env.NODE_ENV !== "production" && claimed.current > 1) console.error(paperError("A FormField holds one control; a second one inside it gets the same id.").message);
    return () => { claimed.current -= 1; };
  }, []);
  const portalDepth = usePortalDepth();
  const context = useMemo<FormFieldContextValue>(() => ({ controlProps, invalid, claim, portalDepth, labelId }), [controlProps, invalid, claim, portalDepth, labelId]);
  return <FormFieldContext.Provider value={context}>{children}</FormFieldContext.Provider>;
}

export type FormFieldState = { isDisabled: boolean; isInvalid: boolean; isRequired: boolean };
export type FormFieldProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "id"> & FormFieldOptions & {
  label: ReactNode;
  children?: ReactNode | ((state: FormFieldState) => ReactNode);
};
export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(function FormField({ label, children, id, disabled = false, required = false, invalid = false, description, error, "aria-describedby": describedBy, className, ...props }, ref) {
  const field = useFormField({ id, disabled, required, invalid, description, error, "aria-describedby": describedBy });
  const { controlProps } = field;
  return <FormFieldScope controlProps={controlProps} invalid={invalid} labelId={field.labelProps.id}>
    <div {...props} ref={ref} className={joinClass(formField, className)} {...stateAttributes({ disabled, invalid, required })}>
      <Text as="label" variant="label" {...part("label")} {...field.labelProps}>{label}{required && <Text as="span" ink="secondary" aria-hidden className={formFieldRequired} />}</Text>
      {typeof children === "function" ? children({ isDisabled: disabled, isInvalid: invalid, isRequired: required }) : children}
      {hasContent(description) && <Text variant="caption" {...part("description")} {...field.descriptionProps}>{description}</Text>}
      {invalid && hasContent(error) && <Text variant="caption" ink="error" {...part("error")} {...field.errorProps}>{error}</Text>}
    </div>
  </FormFieldScope>;
});
