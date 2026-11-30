export const PRIMITIVE_ORDERS = {
  first: ["Element", "Content", "A11y"],
  second: ["Paint", "Control", "Press", "Select", "Float", "Drag", "Focus", "Field", "Layout"],
} as const;
export type PrimitiveOrder = keyof typeof PRIMITIVE_ORDERS;
export const PRIMITIVE_GROUPS = [...PRIMITIVE_ORDERS.first, ...PRIMITIVE_ORDERS.second] as const;
export type PrimitiveGroup = (typeof PRIMITIVE_GROUPS)[number];

export const INVENTORY = {
  primitives: {
    Element: { components: ["Box"], hooks: [] },
    Content: { components: ["Text", "Icon"], hooks: [] },
    A11y: { components: ["FocusScope", "VisuallyHidden", "Scroll", "Portal", "LiveRegion"], hooks: ["useFocusRing", "useFocusWithin", "useOverflowing"], functions: ["announce", "clearAnnouncements", "isTextEntryTarget"] },
    Paint: { components: ["Surface", "Paint"], hooks: [] },
    Control: { components: ["Control"], hooks: [] },
    Press: { components: ["Pressable", "FileTrigger"], hooks: ["usePressable"] },
    Select: { components: ["Selectable", "SelectableGroup"], hooks: ["useSelectable", "useSelectableGroup"] },
    Float: { components: ["Floating"], hooks: ["useFloating", "useFloatingContext"] },
    Drag: { components: ["Draggable", "Droppable", "FileDrop"], hooks: ["useDraggable", "useDroppable"] },
    Focus: { components: ["RovingFocus"], hooks: ["useRovingFocusItem"] },
    Field: { components: ["FormField"], hooks: ["useFormField", "useFormFieldControl"] },
    Layout: { components: ["Stack", "Inline", "Grid"], hooks: [] },
  },
  atoms: ["Button", "IconButton", "Field", "Textarea", "Select", "Checkbox", "Switch", "Radio", "Label", "Badge", "Spinner", "Divider", "Link", "Marker", "SegmentControl", "Slider", "Progress"],
  molecules: [
    "Notice",
    "EmptyState",
    "Stat",
    "DescriptionList",
    "PageHeader",
    "SettingRow",
    "Pager",
    "Avatar",
    "ConfirmDialog",
  ],
  components: ["Sidebar", "Calendar", "DatePicker", "RangeCalendar", "DateRangePicker", "Table", "Panel", "Dialog", "Tabs", "Toolbar", "Toast", "Menu", "Tooltip"],
  anatomy: { Select: ["Option", "Group"], SegmentControl: ["Item"], Sidebar: ["Item", "Group", "Divider", "Footer"], Table: ["Head", "Body", "Row", "Header", "Cell"], Dialog: ["Trigger", "Content", "Close"], Tabs: ["List", "Tab", "Panel"], Toolbar: ["Group", "Button", "Divider"], Menu: ["Trigger", "Content", "Item", "CheckItem", "Heading", "Divider"], Tooltip: ["Trigger", "Content"], Stat: ["Group"], DescriptionList: ["Item"], SettingRow: ["List"], Avatar: ["Group"] },
  utilities: {
    Composition: ["mergeProps", "mergeRefs", "composeEventHandlers"],
    Theme: ["PaperProvider", "useTheme", "useResolvedTheme"],
    Toast: ["useToast"],
  },
  classes: ["surfaceClass", "paintClass", "controlClass", "elevation", "presence", "loop", "reveal", "revealAfter"],
  foundations: [
    "tokens", "transition", "MOTION_CONSUMERS", "FONT_STYLESHEETS", "GLYPH_PATHS",
    "typographyRule", "monoRule", "codeRule", "presetRule", "emphasisRule", "lineRule", "nestedRadius",
    "STATUSES", "NOTICE_TONES", "CHOICE_STATUSES", "ACCENTS", "ACCENT_TONES", "VARIANTS", "SELECTABLE_VARIANTS", "FILLABLE_VARIANTS", "INPUT_VARIANTS", "SEGMENT_VARIANTS", "SURFACE_FILLS", "INK_LEVELS", "INKS", "BORDER_LEVELS", "DIVIDER_LEVELS", "DEPTHS",
    "COLOR_MODES", "THEME_PREFERENCES", "SURFACE_THEMES", "SYSTEM_COLORS",
    "TEXT_VARIANTS", "TEXT_FAMILIES", "CONTROL_SIZES", "CONTROL_ANATOMIES", "CONTROL_FONT_SIZES", "CONTROL_PRESETS", "EMPHASES", "LINK_UNDERLINES",
    "STATE_NAMES", "stateSelector", "PREVIEW_STATES", "previewAttributes", "focusRing", "stateStyle", "linkStyle", "STATE_TINT", "STATE_TINT_PROPERTY",
    "SPACES", "DENSITIES", "STAT_SIZES", "EMPTY_STATE_SIZES", "HEADER_LEVELS", "DESCRIPTION_LAYOUTS", "DIALOG_SIZES", "PROGRESS_VARIANTS", "WEEKDAYS", "DIMENSIONS", "MEASURES", "ICON_SIZES", "GLYPHS", "CONTROL_SHAPES", "SURFACE_RADII", "LINE_SIDES", "LINE_STYLES", "LINE_WEIGHTS",
    "ELEVATIONS", "BREAKPOINTS", "CONTAINERS", "ALIGNS", "JUSTIFIES", "JUSTIFY_ITEMS", "ORIENTATIONS",
    "MOTION_ROLES",
    "sourceVars",
  ],
  polymorphic: [
    "Box", "Surface", "Paint", "Control", "Stack", "Inline", "Grid", "Text", "VisuallyHidden", "Scroll",
    "Pressable", "FileTrigger", "Selectable", "SelectableGroup", "SelectableGroup.Item", "Floating.Trigger", "Floating.Content", "Floating.Close", "Draggable", "Draggable.Handle", "Droppable", "FileDrop", "RovingFocus", "RovingFocus.Item",
    "Button", "IconButton", "Link", "Sidebar.Item", "Dialog.Trigger", "Dialog.Close",
  ],
} as const;
