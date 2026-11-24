import { createRef, type ReactElement } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Button } from "../atoms/Button";
import { Calendar } from "./Calendar";
import { DatePicker } from "./DatePicker";
import { Dialog } from "./Dialog";
import { Panel } from "./Panel";
import { Sidebar } from "./Sidebar";
import { Table } from "./Table";

afterEach(cleanup);

type Props = Record<string, unknown>;
type Target = { id: string; name: string; element: (props: Props) => ReactElement; semantic: (root: HTMLElement) => HTMLElement; visible?: (semantic: HTMLElement) => HTMLElement; noId?: true; joinsLabel?: true };

const inTable = (part: ReactElement) => <Table aria-label="t"><Table.Head><Table.Row><Table.Header>h</Table.Header></Table.Row></Table.Head><Table.Body>{part}</Table.Body></Table>;
const dialog = (props: Props) => <Dialog defaultOpen><Dialog.Content title="T" {...(props as { title?: never })} /></Dialog>;

const TARGETS: Target[] = [
  { id: "components.sidebar.landmark", name: "Sidebar", element: (props) => <Sidebar label="n" {...props} />, semantic: (root) => root.querySelector("nav")! },
  { id: "components.sidebar.landmark", name: "Sidebar.Item", element: (props) => <Sidebar label="n"><Sidebar.Item {...props}>i</Sidebar.Item></Sidebar>, semantic: (root) => root.querySelector("button")! },
  { id: "components.sidebar.landmark", name: "Sidebar.Group", element: (props) => <Sidebar label="n"><Sidebar.Group title="g" {...props} /></Sidebar>, semantic: (root) => root.querySelector("[role=group]")! },
  { id: "components.sidebar.landmark", name: "Sidebar.Divider", element: (props) => <Sidebar label="n"><Sidebar.Divider {...props} /></Sidebar>, semantic: (root) => root.querySelector("hr")! },
  { id: "components.sidebar.footer", name: "Sidebar.Footer", element: (props) => <Sidebar label="n"><Sidebar.Footer {...props}>f</Sidebar.Footer></Sidebar>, semantic: (root) => root.querySelector("nav > div")! },
  { id: "components.table.box", name: "Table", element: (props) => <Table aria-label="t" {...props} />, semantic: (root) => root.querySelector("table")!, visible: (table) => table.parentElement! },
  { id: "components.table.anatomy", name: "Table.Head", element: (props) => <Table aria-label="t"><Table.Head {...props} /></Table>, semantic: (root) => root.querySelector("thead")! },
  { id: "components.table.anatomy", name: "Table.Body", element: (props) => <Table aria-label="t"><Table.Body {...props} /></Table>, semantic: (root) => root.querySelector("tbody")! },
  { id: "components.table.anatomy", name: "Table.Row", element: (props) => inTable(<Table.Row {...props}><Table.Cell>c</Table.Cell></Table.Row>), semantic: (root) => root.querySelector("tbody > tr")! },
  { id: "components.table.anatomy", name: "Table.Header", element: (props) => <Table aria-label="t"><Table.Head><Table.Row><Table.Header {...props}>h</Table.Header></Table.Row></Table.Head></Table>, semantic: (root) => root.querySelector("th")! },
  { id: "components.table.anatomy", name: "Table.Cell", element: (props) => inTable(<Table.Row><Table.Cell {...props}>c</Table.Cell></Table.Row>), semantic: (root) => root.querySelector("td")! },
  { id: "components.panel.surface", name: "Panel", element: (props) => <Panel title="p" {...props} />, semantic: (root) => root.querySelector("section")! },
  { id: "components.dialog.behavior", name: "Dialog.Content", element: dialog, noId: true, semantic: () => screen.getByRole("dialog") },
  { id: "components.calendar.layout", name: "Calendar", joinsLabel: true, noId: true, element: (props) => <Calendar aria-label="c" {...props} />, semantic: (root) => root.firstElementChild as HTMLElement },
  { id: "components.date-picker.layout", name: "DatePicker", element: (props) => <DatePicker aria-label="d" {...props} />, semantic: (root) => root.querySelector("button")!, visible: (button) => button.parentElement! },
];

describe("Components contract", () => {
  for (const target of TARGETS) {
    it(`[${target.id}] ${target.name} gives its ref, id (where it takes one), data-* and aria-label to the documented element, and className, style and data-testid to the visible box`, () => {
      const ref = createRef<never>();
      const view = render(target.element({ ref, "data-x": "x", "aria-label": "named", id: "ident", className: "mine", style: { width: 77 }, "data-testid": "box" }));
      const semantic = target.semantic(view.container);
      const visible = screen.getByTestId("box");
      expect(ref.current).toBe(semantic);
      expect(visible).toBe(target.visible?.(semantic) ?? semantic);
      expect(semantic.getAttribute("data-x")).toBe("x");
      expect(semantic.getAttribute("aria-label")).toEqual(target.joinsLabel ? expect.stringMatching(/^named, /) : "named");
      if (!target.noId) expect(semantic.id).toBe("ident");
      expect(visible.classList.contains("mine")).toBe(true);
      expect(visible.style.width).toBe("77px");
      if (visible !== semantic) {
        expect(semantic.hasAttribute("data-testid")).toBe(false);
        expect(semantic.classList.contains("mine")).toBe(false);
      }
    });
  }

  it("[components.dialog.anatomy] Dialog.Trigger and Dialog.Close give their ref and native attributes to the button", () => {
    const trigger = createRef<HTMLButtonElement>();
    const close = createRef<HTMLButtonElement>();
    render(
      <Dialog defaultOpen>
        <Button as={Dialog.Trigger} ref={trigger} data-x="t">Open</Button>
        <Dialog.Content title="T" actions={<Button as={Dialog.Close} ref={close} data-x="c">Done</Button>} />
      </Dialog>,
    );
    expect(trigger.current).toBe(screen.getByRole("button", { name: "Open", hidden: true }));
    expect(trigger.current?.getAttribute("data-x")).toBe("t");
    expect(close.current).toBe(screen.getByRole("button", { name: "Done" }));
    expect(close.current?.getAttribute("data-x")).toBe("c");
  });
});
