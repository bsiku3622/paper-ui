import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { resolveText } from "../resolvers";
import { STAT_SIZES, TEXT_INK } from "../tokens";
import { Stat } from "./Stat";
import { statGroup, statGroupGap, statGroupMin } from "./Stat.css";

afterEach(cleanup);

const classes = (element: Element, expected: string) => {
  for (const name of expected.split(" ")) expect(element.className).toContain(name);
};

describe("Stat", () => {
  it("[molecules.stat.semantics] is a dl with the label as dt and the value, unit and note together in one dd", () => {
    render(<Stat label="Throughput" value="12.4" unit="MB/s" note="+3% from last week" data-testid="stat" />);
    const root = screen.getByTestId("stat");
    expect(root.tagName).toBe("DL");
    expect(root.children).toHaveLength(2);
    expect(root.children[0]!.tagName).toBe("DT");
    expect(root.children[0]!.textContent).toBe("Throughput");
    expect(root.children[1]!.tagName).toBe("DD");
    expect(root.children[1]!.textContent).toBe("12.4MB/s+3% from last week");
  });

  it("[molecules.stat.semantics] is a div holding dt and dd inside a group, which is the dl", () => {
    render(
      <Stat.Group data-testid="group">
        <Stat label="A" value="1" data-testid="a" />
        <Stat label="B" value="2" data-testid="b" />
      </Stat.Group>,
    );
    const group = screen.getByTestId("group");
    expect(group.tagName).toBe("DL");
    expect(group.children).toHaveLength(2);
    for (const id of ["a", "b"]) {
      const cell = screen.getByTestId(id);
      expect(cell.tagName).toBe("DIV");
      expect(cell.parentElement).toBe(group);
      expect([...cell.children].map((child) => child.tagName)).toEqual(["DT", "DD"]);
    }
  });

  it("[molecules.stat.semantics] omits the unit and the note when they are not given", () => {
    render(<Stat label="Count" value="7" data-testid="stat" />);
    expect(screen.getByTestId("stat").querySelector("dd")!.textContent).toBe("7");
  });

  it("[molecules.stat.label-ink] sets the label in the secondary caption, never the tertiary ink", () => {
    expect(TEXT_INK.caption).toBe("secondary");
    render(<Stat label="Count" value="7" tone="success" note="up" data-testid="stat" />);
    classes(screen.getByText("Count"), resolveText({ variant: "caption", ink: "secondary" }));
    const secondary = new Set(resolveText({ variant: "caption", ink: "secondary" }).split(" "));
    for (const name of resolveText({ variant: "caption", ink: "tertiary" }).split(" ")) if (!secondary.has(name)) expect(screen.getByText("Count").className).not.toContain(name);
  });

  it("[molecules.stat.sizes] sets the value in heading, title or display by size, numeric, with title as the default", () => {
    const role = { sm: "heading", md: "title", lg: "display" } as const;
    for (const size of STAT_SIZES) {
      render(<Stat label="Count" value="7" size={size} data-testid="stat" />);
      classes(screen.getByText("7"), resolveText({ variant: role[size], numeric: true }));
      cleanup();
    }
    render(<Stat label="Count" value="7" />);
    classes(screen.getByText("7"), resolveText({ variant: "title", numeric: true }));
  });

  it("[molecules.stat.sizes] sets the unit in the secondary caption", () => {
    render(<Stat label="Count" value="7" unit="items" />);
    classes(screen.getByText("items"), resolveText({ variant: "caption", ink: "secondary" }));
  });

  it("[molecules.stat.tone-note] gives the note the status ink and the secondary ink without a tone", () => {
    render(<Stat label="Count" value="7" note="up" tone="success" />);
    classes(screen.getByText("up"), resolveText({ variant: "caption", ink: "success" }));
    cleanup();
    render(<Stat label="Count" value="7" note="steady" />);
    classes(screen.getByText("steady"), resolveText({ variant: "caption", ink: "secondary" }));
  });

  it("[molecules.stat.tone-note] never colours the value or the label", () => {
    render(<Stat label="Count" value="7" note="up" tone="error" />);
    expect(screen.getByText("7").className).toBe(resolveText({ variant: "title", numeric: true }));
    classes(screen.getByText("Count"), resolveText({ variant: "caption", ink: "secondary" }));
  });

  it("[molecules.stat.tone-note] reports a tone without a note in development", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(<Stat label="Count" value="7" tone="error" />);
    expect(error).toHaveBeenCalledTimes(1);
    expect(String(error.mock.calls[0]![0])).toContain("[paper-ui]");
    error.mockClear();
    cleanup();
    render(<Stat label="Count" value="7" tone="error" note="down" />);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("[molecules.stat.surfaceless] draws no face, line or shadow of its own", () => {
    render(<Stat label="Count" value="7" data-testid="stat" />);
    const root = screen.getByTestId("stat");
    expect(root.className.split(" ")).toHaveLength(1);
    expect(root.hasAttribute("style")).toBe(false);
  });

  it("[molecules.stat.group] lays its cells out on a grid whose narrowest cell is min, md by default", () => {
    render(<Stat.Group data-testid="group"><Stat label="A" value="1" /></Stat.Group>);
    classes(screen.getByTestId("group"), `${statGroup} ${statGroupMin.md}`);
    cleanup();
    render(<Stat.Group min="lg" gap="sm" data-testid="group"><Stat label="A" value="1" /></Stat.Group>);
    classes(screen.getByTestId("group"), `${statGroup} ${statGroupMin.lg}`);
  });

  it("[molecules.stat.group] takes a gap, lg by default", () => {
    render(<Stat.Group data-testid="group"><Stat label="A" value="1" /></Stat.Group>);
    classes(screen.getByTestId("group"), statGroupGap.lg);
    cleanup();
    render(<Stat.Group gap="xs" data-testid="group"><Stat label="A" value="1" /></Stat.Group>);
    classes(screen.getByTestId("group"), statGroupGap.xs);
  });

  it("[molecules.stat.targets] sends ref, native attributes, className and data-testid to the root", () => {
    const ref = createRef<HTMLElement>();
    render(<Stat ref={ref} id="s" lang="ko" aria-label="Count" className="mine" label="Count" value="7" data-testid="stat" />);
    const root = screen.getByTestId("stat");
    expect(ref.current).toBe(root);
    expect(root.id).toBe("s");
    expect(root.getAttribute("lang")).toBe("ko");
    expect(root.getAttribute("aria-label")).toBe("Count");
    expect(root.className).toContain("mine");
  });

  it("[molecules.stat.targets] sends the group's ref, attributes and className to its dl", () => {
    const ref = createRef<HTMLDListElement>();
    render(<Stat.Group ref={ref} id="g" className="mine" aria-label="Totals" data-testid="group"><Stat label="A" value="1" /></Stat.Group>);
    const group = screen.getByTestId("group");
    expect(ref.current).toBe(group);
    expect(group.id).toBe("g");
    expect(group.getAttribute("aria-label")).toBe("Totals");
    expect(group.className).toContain("mine");
  });
});
