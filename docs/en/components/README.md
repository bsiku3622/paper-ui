# Overview

A Component is a finished part that ties Atoms and Primitives together to do one job. Where an Atom is a control with one role, a Component only means something as a set: a sidebar whose items, groups and drawer move under one contract, or a date choice whose grid and popup move together. Components make no new colour, line or size; they use the Foundations roles and the Atoms' axes, and borrow colour only from the recipes in `primitives/paint/`. The table below lists what the package exposes.
A Component is a finished part that ties Atoms and Primitives together to do one job. Where an Atom is a control with one role, a Component only means something as a set: a sidebar whose items, groups and drawer move under one contract, or a date choice whose grid and popup move together. Components make no new colour, line or size; they use the Foundations roles and the Atoms' axes, and borrow colour only from the recipes in `primitives/paint/`. The package exposes 11 today.

| Component | What it does | Docs |
| --- | --- | --- |
| Sidebar | Navigation that is a rail on wide screens and a drawer on narrow ones | [Sidebar](sidebar.md) |
| Calendar | Chooses one date on a month grid | [Calendar · DatePicker](date-picker.md) |
| DatePicker | A button in the shape of an input frame opens a Calendar in a popup | [Calendar · DatePicker](date-picker.md) |
| RangeCalendar | Chooses a period (start and end) on a month grid | [Calendar · DatePicker](date-picker.md#range) |
| DateRangePicker | A button in the shape of an input frame that opens a RangeCalendar as a popup | [Calendar · DatePicker](date-picker.md#range) |
| Table | A data table on the native table, with density, numeric columns, selected rows and sortable headers | [Table](table.md) |
| Panel | A card with a header bar and a body, which can fold | [Panel](panel.md) |
| Dialog | A modal with a title, a description and actions | [Dialog](dialog.md) |
| Tabs | A real tablist that joins a row of tabs to the panels under it | [Tabs](tabs.md) |
| Toolbar | A row of buttons in groups: one Tab stop, arrow-key movement, toggle buttons | [Toolbar](toolbar.md) |
| Toast | A stack of notices at the bottom that go away by themselves, raised with `useToast()`: read aloud, paused while read, with an undo action | [Toast](toast.md) |
| Menu | The list of actions that a button opens. Arrow keys, Home, End and typing move; toggle items, group headings and dividers | [Menu](menu.md) |
| Tooltip | Short text that appears when a control is pointed at or reached by the keyboard: `role="tooltip"`, never takes focus, open delay, Escape, a blocked control | [Tooltip](tooltip.md) |
