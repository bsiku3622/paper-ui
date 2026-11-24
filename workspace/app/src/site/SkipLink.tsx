import type { MouseEvent } from "react";

import { Link, VisuallyHidden, surfaceClass } from "@studio-baeks/paper-ui";

import * as s from "./shell.css";

// A fragment jump only scrolls in some engines; focusing the target is what moves a keyboard user on.
const jump = (event: MouseEvent<HTMLAnchorElement>) => {
  const target = document.getElementById(event.currentTarget.hash.slice(1));
  target?.focus();
  if (target && document.activeElement === target) event.preventDefault();
};

export const SkipLink = ({ to, children }: { to: string; children: string }) => (
  <VisuallyHidden focusable className={`${surfaceClass({ fill: "raised", border: true, elevation: "toast" })} ${s.skipLink}`}>
    <Link href={`#${to}`} underline="hover" className={s.navLink.plain} onClick={jump}>{children}</Link>
  </VisuallyHidden>
);
