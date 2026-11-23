import { createContext, forwardRef, useContext, type HTMLAttributes, type ReactNode } from "react";

import { paperError } from "../internal/errors";
import { joinClass } from "../internal/joinClass";
import { Text } from "../primitives/Text";
import type { Dimension, Space, StatSize, Status, TextVariant } from "../tokens";
import { statDetail, statFigure, statGroup, statGroupGap, statGroupMin, statRoot, statTerm } from "./Stat.css";

export type StatProps = Omit<HTMLAttributes<HTMLElement>, "className" | "children"> & {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  note?: ReactNode;
  tone?: Status;
  size?: StatSize;
  className?: string;
  "data-testid"?: string;
};

export type StatGroupProps = Omit<HTMLAttributes<HTMLDListElement>, "className"> & {
  min?: Dimension;
  gap?: Space;
  className?: string;
  "data-testid"?: string;
  children: ReactNode;
};

const VALUE_ROLE = { sm: "heading", md: "title", lg: "display" } as const satisfies Record<StatSize, TextVariant>;

const InGroup = createContext(false);

const StatImpl = forwardRef<HTMLElement, StatProps>(function Stat({ label, value, unit, note, tone, size = "md", className, ...rest }, ref) {
  const grouped = useContext(InGroup);
  if (tone !== undefined && (note == null || note === "") && process.env.NODE_ENV !== "production") {
    console.error(paperError("A Stat tone colours the note, so it needs a note: colour alone would carry the meaning.").message);
  }
  const Root = grouped ? "div" : "dl";
  return (
    <Root ref={ref as never} className={joinClass(statRoot, className)} {...rest}>
      <Text as="dt" variant="caption" ink="secondary" className={statTerm}>{label}</Text>
      <dd className={statDetail}>
        <span className={statFigure}>
          <Text as="span" variant={VALUE_ROLE[size]} numeric>{value}</Text>
          {unit == null ? null : <Text as="span" variant="caption" ink="secondary">{unit}</Text>}
        </span>
        {note == null ? null : <Text as="span" variant="caption" ink={tone ?? "secondary"}>{note}</Text>}
      </dd>
    </Root>
  );
});

const StatGroup = forwardRef<HTMLDListElement, StatGroupProps>(function StatGroup({ min = "md", gap = "lg", className, children, ...rest }, ref) {
  return (
    <dl ref={ref} className={joinClass(statGroup, statGroupMin[min], statGroupGap[gap], className)} {...rest}>
      <InGroup.Provider value>{children}</InGroup.Provider>
    </dl>
  );
});

export const Stat = Object.assign(StatImpl, { Group: StatGroup });
