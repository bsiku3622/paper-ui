import type { ReactNode } from "react";

import { Icon, type IconProps } from "@studio-baeks/paper-ui";

export type GlyphProps = Omit<IconProps, "children">;

const glyph = (name: string, paths: ReactNode) => {
  const Glyph = (props: GlyphProps) => <Icon {...props}>{paths}</Icon>;
  Glyph.displayName = `${name}Icon`;
  return Glyph;
};

export const LanguagesIcon = glyph("Languages", <path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6" />);
export const EditIcon = glyph("Edit", <path d="m14.7 6.3 3 3M4 20l4.2-.9L19.2 8a2.1 2.1 0 0 0-3-3L5.2 16.1 4 20Z" />);
export const GripIcon = glyph(
  "Grip",
  <>
    <circle cx="9" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="9" cy="18" r="1" />
    <circle cx="15" cy="6" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="15" cy="18" r="1" />
  </>,
);
export const StarIcon = glyph("Star", <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8L12 3.5Z" />);
export const BoxIcon = glyph("Box", <><path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" /><path d="m3 8 9 5 9-5M12 13v8" /></>);
export const DeployIcon = glyph("Deploy", <><path d="M12 19V6" /><path d="m6 11 6-6 6 6" /><path d="M5 21h14" /></>);
export const ActivityIcon = glyph("Activity", <path d="M22 12h-4l-3 9L9 3l-3 9H2" />);
export const CardIcon = glyph("Card", <><rect x="3" y="6" width="18" height="14" rx="3.5" /><path d="M3 10h18M16 15h.01" /></>);
export const ShieldIcon = glyph("Shield", <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z" />);
export const BookIcon = glyph("Book", <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z" /><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v16h5.5a2.5 2.5 0 0 1 2.5 2.5v-16Z" /></>);
export const HelpIcon = glyph("Help", <><circle cx="12" cy="12" r="9" /><path d="M9.6 9.6a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1.9-1.1 1.7" /><path d="M12 17h.01" /></>);
export const BellIcon = glyph("Bell", <><path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4l2-2Z" /><path d="M10 21h4" /></>);
export const UndoIcon = glyph("Undo", <><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></>);
export const PanelIcon = glyph("Panel", <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M15 4v16" /></>);
export const PointerIcon = glyph("Pointer", <path d="m5 4 14 6.5-6 1.8L10.5 19 5 4Z" />);
