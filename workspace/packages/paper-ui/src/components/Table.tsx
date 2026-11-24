import { forwardRef, useEffect, useRef, useState, type HTMLAttributes, type RefObject, type ReactNode, type TdHTMLAttributes, type ThHTMLAttributes, type TableHTMLAttributes } from "react";

import { joinClass } from "../internal/joinClass";
import { useFocusRing } from "../primitives/a11y/focus";
import { Box, type BoxLayoutProps } from "../primitives/Box";
import { tableCellPaint, tableHeaderPaint, tableRowItemPaint, tableRowPaint, tableSortPaint, tableStickyPaint } from "../primitives/paint/recipes.css";
import { Icon } from "../primitives/Icon";
import { Pressable } from "../primitives/press/Pressable";
import { stateAttributes, type Density, type Space } from "../tokens";
import { tableBox, tableCell, tableDensity, tableHeader, tableInset, tableNumeric, tableRoot, tableRow, tableSort, tableSortIcon, tableTruncate } from "./Table.css";

export type TableSort = "ascending" | "descending" | "none";

export type TableProps = Omit<TableHTMLAttributes<HTMLTableElement>, "className" | "style" | "children"> & {
  density?: Density;
  inset?: Space;
  stickyHeader?: boolean;
  maxHeight?: BoxLayoutProps["maxHeight"];
  children?: ReactNode;
  className?: string;
  style?: HTMLAttributes<HTMLElement>["style"];
  "data-testid"?: string;
};

export type TableSectionProps = Omit<HTMLAttributes<HTMLTableSectionElement>, "className"> & { className?: string };

export type TableRowProps = Omit<HTMLAttributes<HTMLTableRowElement>, "className"> & {
  selected?: boolean;
  hoverable?: boolean;
  className?: string;
};

export type TableHeaderProps = Omit<ThHTMLAttributes<HTMLTableCellElement>, "className" | "width"> &
  Pick<BoxLayoutProps, "width" | "minWidth" | "maxWidth" | "hideBelow"> & {
    numeric?: boolean;
    sort?: TableSort;
    onSort?: () => void;
    className?: string;
  };

export type TableCellProps = Omit<TdHTMLAttributes<HTMLTableCellElement>, "className" | "width"> &
  Pick<BoxLayoutProps, "width" | "minWidth" | "maxWidth" | "hideBelow"> & {
    numeric?: boolean;
    truncate?: boolean;
    className?: string;
  };

function useOverflowing(box: RefObject<HTMLElement | null>): boolean {
  const [overflowing, setOverflowing] = useState(false);
  useEffect(() => {
    const element = box.current;
    if (element === null || typeof ResizeObserver === "undefined") return;
    const measure = () => setOverflowing(element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight);
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    measure();
    return () => observer.disconnect();
  }, [box]);
  return overflowing;
}

const TableRoot = forwardRef<HTMLTableElement, TableProps>(function Table(
  { density = "regular", inset, stickyHeader = false, maxHeight, children, className, style, "data-testid": testid, ...rest },
  ref,
) {
  const box = useRef<HTMLDivElement>(null);
  const overflowing = useOverflowing(box);
  const { focusProps, isFocusVisible } = useFocusRing();
  const region = overflowing && (rest["aria-label"] !== undefined || rest["aria-labelledby"] !== undefined);
  return (
    <Box
      ref={box}
      maxHeight={maxHeight}
      className={joinClass(tableBox, inset !== undefined && tableInset[inset], className)}
      style={style}
      data-testid={testid}
      {...focusProps}
      {...stateAttributes({ focusVisible: isFocusVisible })}
      tabIndex={overflowing ? 0 : undefined}
      role={region ? "region" : undefined}
      aria-label={region ? rest["aria-label"] : undefined}
      aria-labelledby={region ? rest["aria-labelledby"] : undefined}
    >
      <table ref={ref} className={joinClass(tableRoot, tableDensity[density], stickyHeader && tableStickyPaint)} {...rest}>
        {children}
      </table>
    </Box>
  );
});

const TableHead = forwardRef<HTMLTableSectionElement, TableSectionProps>(function TableHead({ className, ...rest }, ref) {
  return <thead ref={ref} className={className} {...rest} />;
});

const TableBody = forwardRef<HTMLTableSectionElement, TableSectionProps>(function TableBody({ className, ...rest }, ref) {
  return <tbody ref={ref} className={className} {...rest} />;
});

const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(function TableRow({ selected, hoverable = false, className, ...rest }, ref) {
  return (
    <tr
      ref={ref}
      aria-selected={selected}
      {...stateAttributes({ selected })}
      className={joinClass(tableRow, tableRowPaint, hoverable && tableRowItemPaint, className)}
      {...rest}
    />
  );
});

const SORT_PATHS = {
  ascending: "M12 19V5m-6 6 6-6 6 6",
  descending: "M12 5v14m-6-6 6 6 6-6",
  none: "m8 9 4-4 4 4M8 15l4 4 4-4",
} as const;

const TableHeaderCell = forwardRef<HTMLTableCellElement, TableHeaderProps>(function TableHeader(
  { scope = "col", numeric = false, sort, onSort, width, minWidth, maxWidth, hideBelow, className, children, ...rest },
  ref,
) {
  const sorted = sort ?? (onSort ? "none" : undefined);
  const arrow = sorted !== undefined && (onSort !== undefined || sorted !== "none")
    ? <Icon className={tableSortIcon}><path d={SORT_PATHS[sorted]} /></Icon>
    : null;
  return (
    <Box
      as="th"
      ref={ref}
      scope={scope}
      aria-sort={sorted}
      width={width}
      minWidth={minWidth}
      maxWidth={maxWidth}
      hideBelow={hideBelow}
      className={joinClass(tableHeader, tableHeaderPaint, numeric && tableNumeric, className)}
      {...rest}
    >
      {onSort ? (
        <Pressable className={joinClass(tableSort, tableSortPaint)} onPress={() => onSort()}>
          {children}
          {arrow}
        </Pressable>
      ) : (
        <>{children}{arrow}</>
      )}
    </Box>
  );
});

const TableCellImpl = forwardRef<HTMLTableCellElement, TableCellProps>(function TableCell(
  { numeric = false, truncate = false, width, minWidth, maxWidth, hideBelow, className, ...rest },
  ref,
) {
  return (
    <Box
      as="td"
      ref={ref}
      width={width}
      minWidth={minWidth}
      maxWidth={maxWidth}
      hideBelow={hideBelow}
      className={joinClass(tableCell, tableCellPaint, numeric && tableNumeric, truncate && tableTruncate, className)}
      {...rest}
    />
  );
});

export const Table = Object.assign(TableRoot, { Head: TableHead, Body: TableBody, Row: TableRow, Header: TableHeaderCell, Cell: TableCellImpl });
