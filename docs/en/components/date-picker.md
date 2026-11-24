# Calendar · DatePicker

Calendar is the Component that chooses one date on a month grid, and DatePicker is the Component whose button, in the shape of an input frame, opens a Calendar as a popup. The same pair exists for a period: RangeCalendar and DateRangePicker ([Range](#range)). A field to type a date in, a time and several months at once are not in this version. Keyboard movement, focus and calendar arithmetic are left to the React Aria calendar ([the React Aria boundary](../primitives/a11y.md)), and Paper does all the drawing.

| Component | Main props | Default | Responsibility |
| --- | --- | --- | --- |
| Calendar | value · defaultValue · onValueChange · min · max · isDateUnavailable · firstDayOfWeek · marked · size · shape · disabled · focusOnMount | size xs / shape rounded, no value | The month grid, paging, choosing a day, the keyboard. It puts on no face |
| DatePicker | the value props of Calendar · placeholder · name · form · status · size · fontSize · shape · variant · fill · shadow · disabled · required | size md / shape rounded / hairline, empty | The button, the popup, focus back on close, the form value |
| RangeCalendar | as Calendar, but the value is `{ start, end }` | size xs / shape rounded, no value | Two presses for start and end, one joined band, the preview. It puts on no face |
| DateRangePicker | the value props of RangeCalendar · placeholder · startName · endName · form · the axes of DatePicker · required | as DatePicker | The button, the popup, closing and focus back at the end, two form values |

## Value

A date is a `"YYYY-MM-DD"` string. `value` is controlled and `defaultValue` uncontrolled (`null` is an empty value), and choosing a day calls `onValueChange(value)` with a string of the same form. A string that cannot be read is read as no value, which includes a day the calendar does not have, such as `2026-02-31`, and a string with a time on it, such as `2026-11-20T10:00`. The chosen day takes a primary solid face, today takes one hairline and bold text with no face, and every other day is a faceless ghost. Cells outside the shown month stay empty. The month shown first is the value's, or today's when there is none.

`firstDayOfWeek` (`"sun"`, `"mon"`, … `"sat"`; the vocabulary `WEEKDAYS`) is the day a week starts on. Left out, it follows the locale's first day (Sunday for `ko-KR`, Monday for `en-GB`); given, that day is the first column whatever the locale says, and the weekday headers and the grid move together. The column order follows the writing direction `dir` gives, so under RTL the first column still sits at the start side. DatePicker and DateRangePicker hand the value on to the calendar in their popup.

Choosing the day that is already chosen does not call `onValueChange`: like the other value parts, a calendar reports only when the value changes. A range counts as the same value when both its start and its end are the same. DatePicker and DateRangePicker still close the popup and return focus to the button then, and the value stays.

The weekday headers are in secondary ink. They are text you have to read to use the calendar, so they do not take the receding tertiary.

Days outside `min` and `max` (the same strings) and days that `isDateUnavailable(date)` calls unavailable are drawn disabled and cannot be pressed. The previous and next buttons are disabled too on the side of a month that `min` or `max` shuts. The disabled look is the same disabled state as the other controls. `min` and `max` are only limits, so nothing between them is painted. A value outside them stays the value, but its day is not drawn as chosen, so keep the value inside the limits. A range wholly outside them keeps its band in RangeCalendar, drawn over the disabled days. A `min` after `max` is read as neither being set, and development builds report an error once.

`marked` is a list of date strings, and a 4px dot sits under the number of each, near the bottom of the cell. The dot takes the paint of the Badge `dot` and follows the text colour, so it reads on the chosen day too. A dot only tells the eye (`aria-hidden`), so a screen that has to read out what it means writes it as text beside the day.

## Keyboard and locale

One day is the tab stop, and inside it the arrow keys move by a day or a week, PageUp and PageDown by a month (with Shift, by a year), and Home and End to the first and last day of the month. Enter and Space choose. The left and right arrows follow the writing direction, so inside an ancestor with `dir="rtl"` they swap (the direction is read again each time the Calendar renders), and the arrows on the previous and next buttons are mirrored with them. Crossing a month takes the shown month along, and the header with the previous and next buttons is reached with Tab.

Month names, weekday names, the first day of the week and the labels of the days (`aria-label`) follow the `locale` of [PaperProvider](../primitives/README.md), or the document's `lang` without one. `ko` starts on Sunday and `en-GB` on Monday. The names of the previous and next buttons are locale words too, and they are not in the `messages` list of Paper. `Intl` decides how a date is written.

## Form

A day is a Control icon anatomy, so it follows the ladder of `size`: xs (32) by default, and the previous and next `IconButton` (`muted`) in the header have the same size. `shape` follows the app's [controlShape](../foundations/shape.md) and is rounded by default. Calendar is a grid that puts on no face, so on a card the parent decides the face (the popup of DatePicker is a raised face). `ref` goes to the outer element, and `className`, `data-testid` and the other attributes go to the same element. With `disabled` every day and button is disabled.

Under forced colors the chosen day is a Highlight face with HighlightText, and so are the start and end days of a range. A day that is only today is not a Highlight face, and an unavailable day left chosen is a GrayText face, not Highlight.

## DatePicker

The button writes the chosen day in the locale's medium date (`Intl.DateTimeFormat`, such as `Nov 20, 2026` or `2026. 11. 20.`) in the same input frame as [Field and Select](../atoms/README.md#common-axes), with a calendar icon on the right. With no value it writes the `placeholder` in tertiary ink, and stays empty without one. The button announces `aria-haspopup="dialog"` and `aria-expanded`, and once open `aria-controls` points at the popup's id. The popup is named by the button's `aria-label` or the text of its `<label>`. When it opens, focus goes to the chosen day of the Calendar, or today without one.

The popup is a popover of [Floating](../primitives/float.md) (role dialog) holding the Calendar on a raised face. Choosing a day sets the value, calls `onValueChange`, closes the popup and returns focus to the button. Escape and a press outside close it without changing the value. `min`, `max`, `isDateUnavailable` and `marked` go to the Calendar. With `value` the app holds the value and the chosen day is told only through `onValueChange`.

With `name`, a hidden input sends the ISO value with the form (`form` can attach it to another form), and the value is an empty string when there is none. A value that cannot be read is not written on the button and is not sent either (an empty string). A required empty DatePicker is a missing value to the form check, and the focus a browser points at goes to the button. `required` sits on the hidden input only, and the button carries no `aria-required` (a button role does not allow it). When the form resets it returns to `defaultValue`. With `disabled` it does not open and sends no value. Inside a [FormField](../primitives/field.md) it takes `id`, `disabled`, `required`, `aria-invalid`, `aria-describedby` and the status edge as Field does.

When a reset returns the value to `defaultValue`, DatePicker calls `onValueChange(defaultValue)` once. A native input raises no event on reset, but DatePicker is a value part that has to tell the app its value. It does not call when nothing changes because the chosen value already is `defaultValue`, and when `value` is given the app holds the value and a reset leaves it alone. DateRangePicker is the same.

`status`, `size`, `fontSize`, `shape`, `variant`, `fill` and `shadow` are the same axes as in Field and Select and mean the same. `ref` goes to the button, and `className`, `style` and `data-testid` to the input frame (the outer element). The width fills the parent, so the app decides it.

Under forced colors the open calendar panel of a DatePicker and a DateRangePicker has no face or shadow, so it keeps its edge as a 1px solid border (CanvasText).

```tsx
<DatePicker
  aria-label="Due date"
  name="due"
  min="2026-11-01"
  marked={["2026-11-12"]}
  onValueChange={save}
/>
```

## Range

RangeCalendar chooses a period on the same grid as Calendar. The value is `{ start, end }` (both `"YYYY-MM-DD"`) and `null` is an empty value, with `value`, `defaultValue` and `onValueChange` as in Calendar. The first press is the start and the second the end: a second press that is earlier swaps the two days, and the same day twice is a one-day period. `onValueChange` is called once, when the end is set, and not while only the start is. With `value` the app holds the value.

One soft band runs from the start to the end, both included. The cells touch side by side so the band never breaks, and it is cut straight at the ends of a week row. The start and end days are solid, with rounded outer corners and square inner corners that join the band; a one-day period is rounded all round. When today is not an end day its ring stays on the band, and the dot of `marked` sits in the same place on it.

Under forced colors the soft face is gone, so the band continues as a 1px ButtonText line above and below. The start and end days keep the border the OS draws on every day.

While the end is still to come, the band is drawn from the start day to the day the pointer or focus is on, and runs backwards if that day is earlier. Setting the start by keyboard moves the focus a day ahead so the band shows at once; choose the end with the arrow keys and Enter. The preview is not a value, so it does not call `onValueChange`.

Days outside `min` and `max` and days that `isDateUnavailable` calls unavailable are disabled as in Calendar and cannot be pressed as a start or an end. A period with a blocked day in between cannot be chosen. A `min` after `max` is read as neither being set, as in Calendar. `size`, `shape`, `disabled`, `marked`, ref and `className` mean what they do in Calendar. With `focusOnMount` the focus goes to the start day of the value, or today.

The button of DateRangePicker writes the period on one line in the locale's medium date range (`formatRange` of `Intl.DateTimeFormat`, such as `Nov 5 – 12, 2026` or `2026. 11. 5. ~ 2026. 12. 12.`) in the same input frame as DatePicker, and one date for a one-day period. With no value it is the `placeholder`. `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` are as in DatePicker, and when it opens the focus goes to the start day of the RangeCalendar.

The popup is the same Floating popover as DatePicker's. It stays open for the first press, and when the second sets the end the value is set, `onValueChange` is called, the popup closes and the focus returns to the button. Escape and a press outside close it without changing the value. `min`, `max`, `isDateUnavailable` and `marked` go to the RangeCalendar, and with `value` the app holds the value.

With `startName` and `endName`, two hidden inputs send the ISO dates with the form (`form` can attach them to another form), and a value that is missing is an empty string. A `value` whose start is later than its end is read with the two days swapped, so the earlier day is the start on the button and in the form, and if either day cannot be read the whole period is no value. A required empty DateRangePicker is a missing value to the form check and the focus a browser points at goes to the button. `required` sits on the hidden input only, and the button carries no `aria-required`. When the form resets it returns to `defaultValue`, and with `disabled` it does not open and sends no value. Inside a [FormField](../primitives/field.md) it takes `id`, `disabled`, `required`, `aria-invalid` and `aria-describedby` as DatePicker does. `status`, `size`, `fontSize`, `shape`, `variant`, `fill` and `shadow` are the axes of DatePicker and mean the same; `ref` goes to the button, and `className`, `style` and `data-testid` to the input frame.

```tsx
<DateRangePicker
  aria-label="Stay"
  startName="from"
  endName="to"
  defaultValue={{ start: "2026-11-05", end: "2026-11-12" }}
  onValueChange={save}
/>
```
