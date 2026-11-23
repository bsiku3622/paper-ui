import { createContext, forwardRef, useContext, type ElementType, type HTMLAttributes, type ReactNode } from "react";

import { joinClass } from "../internal/joinClass";
import { FormFieldScope, useFormField } from "../primitives/field/FormField";
import { Text } from "../primitives/Text";
import { VALUE_ATTRIBUTE, stateAttributes, type Orientation } from "../tokens";
import { settingRowControl, settingRowList, settingRowRoot, settingRowRuled, settingRowText, settingRowVertical } from "./SettingRow.css";

export type SettingRowProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "children" | "id"> & {
  label: ReactNode;
  description?: ReactNode;
  orientation?: Orientation;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  children: ReactNode;
  className?: string;
  "data-testid"?: string;
};

export type SettingRowListProps = Omit<HTMLAttributes<HTMLUListElement>, "className"> & {
  children: ReactNode;
  className?: string;
  "data-testid"?: string;
};

const InList = createContext(false);

const SettingRowRoot = forwardRef<HTMLDivElement, SettingRowProps>(function SettingRow(
  { label, description, orientation = "horizontal", id, disabled = false, required = false, children, className, ...rest },
  ref,
) {
  const inList = useContext(InList);
  const Root = (inList ? "li" : "div") as ElementType;
  const field = useFormField({ id, disabled, required, description });
  const hasDescription = description !== undefined && description !== null && description !== false;
  return (
    <FormFieldScope controlProps={field.controlProps}>
      <Root
        {...rest}
        ref={ref}
        className={joinClass(settingRowRoot, orientation === "vertical" && settingRowVertical, inList && settingRowRuled, className)}
        {...stateAttributes({ disabled, required })}
      >
        <div className={settingRowText}>
          <Text as="label" strong {...{ [VALUE_ATTRIBUTE.part]: "label" }} {...field.labelProps}>{label}</Text>
          {hasDescription && <Text variant="caption" ink="secondary" {...{ [VALUE_ATTRIBUTE.part]: "description" }} {...field.descriptionProps}>{description}</Text>}
        </div>
        <div className={settingRowControl}>{children}</div>
      </Root>
    </FormFieldScope>
  );
});

const SettingRowList = forwardRef<HTMLUListElement, SettingRowListProps>(function SettingRowList({ className, ...rest }, ref) {
  return (
    <InList.Provider value={true}>
      <ul {...rest} ref={ref} className={joinClass(settingRowList, className)} />
    </InList.Provider>
  );
});

export const SettingRow = Object.assign(SettingRowRoot, { List: SettingRowList });
