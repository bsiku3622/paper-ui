import { keys } from "./helpers";

const CIRCLE = "M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0";
const LENS = "M4 10.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0M16 16l5 5";
const EYE = "M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12ZM9.25 12a2.75 2.75 0 1 0 5.5 0a2.75 2.75 0 1 0-5.5 0";

export const GLYPH_PATHS = {
  "chevron-up": "M6 14.5 12 8.5 18 14.5",
  "chevron-down": "M6 9.5 12 15.5 18 9.5",
  "chevron-left": "M14.5 6 8.5 12 14.5 18",
  "chevron-right": "M9.5 6 15.5 12 9.5 18",
  "arrow-up": "M12 19V5M5.5 11.5 12 5l6.5 6.5",
  "arrow-down": "M12 5v14M5.5 12.5 12 19l6.5-6.5",
  "arrow-left": "M19 12H5M11.5 5.5 5 12l6.5 6.5",
  "arrow-right": "M5 12h14M12.5 5.5 19 12l-6.5 6.5",
  check: "M5 12.5 10 17.5 19 7",
  close: "M6 6l12 12M18 6 6 18",
  plus: "M12 5v14M5 12h14",
  menu: "M4 7h16M4 12h16M4 17h16",
  search: LENS,
  "zoom-in": `${LENS}M10.5 8v5M8 10.5h5`,
  "zoom-out": `${LENS}M8 10.5h5`,
  trash: "M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5",
  download: "M12 4v12M7 11l5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4",
  "external-link": "M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4",
  rotate: "M20 12a8 8 0 1 1-2.4-5.7L20 8.5M20 4v4.5h-4.5",
  sort: "M8 9l4-4 4 4M8 15l4 4 4-4",
  info: `${CIRCLE}M12 11v5.5M12 7.5v.5`,
  success: `${CIRCLE}M8.5 12.5 11 15l4.5-5`,
  warning: "M12 4 3 20h18ZM12 10v4M12 16.5v.5",
  error: `${CIRCLE}M12 7.5V13M12 16v.5`,
  eye: EYE,
  "eye-off": `${EYE}M3 3l18 18`,
  calendar: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z",
  clock: `${CIRCLE}M12 7.5V12l3 2`,
  settings: "M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1",
  sliders: "M5 4v16M12 4v16M19 4v16M3 15h4M10 8h4M17 13h4",
  folder: "M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z",
  image: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM7 9a2 2 0 1 0 4 0a2 2 0 1 0-4 0M21 15l-3.1-3.1a2 2 0 0 0-2.8 0L6 21",
  camera: "M3 8a1 1 0 0 1 1-1h3l1.5-2h7L17 7h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1ZM8.5 13a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0",
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  layers: "M12 4 3 8.5l9 4.5 9-4.5ZM3 12.5l9 4.5 9-4.5M3 16.5 12 21l9-4.5",
  play: "M8 5v14l11-7Z",
  pause: "M8 5v14M16 5v14",
  sun: "M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41",
  moon: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z",
} as const;

export const GLYPHS = keys(GLYPH_PATHS);
export type Glyph = keyof typeof GLYPH_PATHS;
