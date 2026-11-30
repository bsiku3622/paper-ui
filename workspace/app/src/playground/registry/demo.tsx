import { Icon, Surface, Text } from "@studio-baeks/paper-ui";

import { named } from "./jsx";

export const homePath = <path d="M4 11 12 4l8 7v9H4z" />;

export const glyph = {
  grip: (
    <Icon size="caption">
      <circle cx="9" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="9" cy="18" r="1" />
      <circle cx="15" cy="6" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="15" cy="18" r="1" />
    </Icon>
  ),
  plus: <Icon glyph="plus" />,
  search: <Icon size="caption" glyph="search" />,
  menu: <Icon glyph="menu" />,
  home: <Icon>{homePath}</Icon>,
  file: <Icon><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" /></Icon>,
  clock: <Icon glyph="clock" />,
  settings: <Icon glyph="settings" />,
  trash: <Icon glyph="trash" />,
  thermometer: <Icon><path d="M14 14.8V4a2 2 0 1 0-4 0v10.8a4 4 0 1 0 4 0z" /></Icon>,
  upload: <Icon><path d="M12 16V4M7 9l5-5 5 5M5 20h14" /></Icon>,
  undo: <Icon><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></Icon>,
  redo: <Icon><path d="m15 14 5-5-5-5" /><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" /></Icon>,
  bold: <Icon><path d="M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z" /></Icon>,
  italic: <Icon><path d="M19 4h-9M14 20H5M15 4 9 20" /></Icon>,
  list: <Icon><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" /></Icon>,
};

export const sunkenBoxes = (labels: readonly string[]) =>
  labels.map((label) => (
    <Surface key={label} fill="sunken" radius="sm" padding="sm">
      <Text variant="caption" as="span">{label}</Text>
    </Surface>
  ));

export const stay = named("(event) => event.preventDefault()", (event: { preventDefault(): void }) => event.preventDefault());
