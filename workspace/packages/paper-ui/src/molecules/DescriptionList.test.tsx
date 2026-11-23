import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { Text } from "../primitives/Text";
import { DESCRIPTION_LAYOUTS } from "../tokens";
import { DescriptionList } from "./DescriptionList";
import { descriptionDivided, descriptionGrid, descriptionLabelWidth, descriptionCellMin, descriptionRows } from "./DescriptionList.css";

afterEach(cleanup);

const list = (props: Partial<Parameters<typeof DescriptionList>[0]> = {}) => {
  render(
    <DescriptionList data-testid="list" {...props}>
      <DescriptionList.Item label="Name" data-testid="first">Quarterly report</DescriptionList.Item>
      <DescriptionList.Item label="Size" data-testid="second">2,481 KB</DescriptionList.Item>
    </DescriptionList>,
  );
  return screen.getByTestId("list");
};

describe("DescriptionList", () => {
  it("[molecules.description-list.semantics] is a dl of div groups, each holding a dt and then a dd", () => {
    const root = list();
    expect(root.tagName).toBe("DL");
    expect([...root.children].map((child) => child.tagName)).toEqual(["DIV", "DIV"]);
    for (const group of root.children) expect([...group.children].map((child) => child.tagName)).toEqual(["DT", "DD"]);
    expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual(["Name", "Size"]);
    expect(screen.getAllByRole("definition").map((term) => term.textContent)).toEqual(["Quarterly report", "2,481 KB"]);
  });

  it("[molecules.description-list.semantics] draws no element for the separators", () => {
    expect(list().querySelectorAll("hr, [role='separator']")).toHaveLength(0);
  });

  it("[molecules.description-list.layouts] is rows with dividers by default and takes layout from DESCRIPTION_LAYOUTS", () => {
    expect(DESCRIPTION_LAYOUTS).toEqual(["rows", "grid"]);
    const root = list();
    expect(root.classList.contains(descriptionRows)).toBe(true);
    expect(root.classList.contains(descriptionDivided)).toBe(true);
    expect(root.classList.contains(descriptionLabelWidth.sm)).toBe(true);
  });

  it("[molecules.description-list.layouts] drops the dividers on request, and ignores them in grid", () => {
    expect(list({ dividers: false }).classList.contains(descriptionDivided)).toBe(false);
    cleanup();
    const grid = list({ layout: "grid", dividers: true, min: "lg" });
    expect(grid.classList.contains(descriptionGrid)).toBe(true);
    expect(grid.classList.contains(descriptionDivided)).toBe(false);
    expect(grid.classList.contains(descriptionRows)).toBe(false);
    expect(grid.classList.contains(descriptionCellMin.lg)).toBe(true);
    expect(grid.classList.contains(descriptionCellMin.md)).toBe(false);
  });

  it("[molecules.description-list.layouts] takes labelWidth for rows", () => {
    const root = list({ labelWidth: "lg" });
    expect(root.classList.contains(descriptionLabelWidth.lg)).toBe(true);
    expect(root.classList.contains(descriptionLabelWidth.sm)).toBe(false);
  });

  it("[molecules.description-list.label-ink] gives the label the secondary ink and the value the primary one", () => {
    render(
      <>
        <Text data-testid="secondary" ink="secondary">x</Text>
        <Text data-testid="tertiary" ink="tertiary">x</Text>
        <Text data-testid="primary">x</Text>
      </>,
    );
    const secondary = [...screen.getByTestId("secondary").classList];
    const tertiary = [...screen.getByTestId("tertiary").classList];
    const primary = [...screen.getByTestId("primary").classList];
    cleanup();
    list();
    const label = [...screen.getAllByRole("term")[0]!.classList];
    const value = [...screen.getAllByRole("definition")[0]!.classList];
    const inkClasses = secondary.filter((name) => !primary.includes(name));
    expect(inkClasses.length).toBeGreaterThan(0);
    expect(inkClasses.every((name) => label.includes(name))).toBe(true);
    expect(tertiary.filter((name) => !primary.includes(name)).some((name) => label.includes(name))).toBe(false);
    expect(inkClasses.some((name) => value.includes(name))).toBe(false);
  });

  it("[molecules.description-list.truncate] truncates one value and keeps a string value whole in title", () => {
    render(
      <DescriptionList>
        <DescriptionList.Item label="Id" truncate>abcdefghij</DescriptionList.Item>
        <DescriptionList.Item label="Node" truncate><b>node</b></DescriptionList.Item>
        <DescriptionList.Item label="Plain">plain text</DescriptionList.Item>
      </DescriptionList>,
    );
    const [id, node, plain] = screen.getAllByRole("definition");
    expect(id!.getAttribute("title")).toBe("abcdefghij");
    expect(node!.hasAttribute("title")).toBe(false);
    expect(plain!.hasAttribute("title")).toBe(false);
    expect(id!.className).not.toBe(plain!.className);
  });

  it("sets mono and numeric on the value only, with the classes Text gives them", () => {
    render(
      <DescriptionList>
        <DescriptionList.Item label="Id" mono numeric>0042</DescriptionList.Item>
        <DescriptionList.Item label="Name">plain</DescriptionList.Item>
      </DescriptionList>,
    );
    const [marked, plain] = screen.getAllByRole("definition");
    expect(marked!.className).not.toBe(plain!.className);
    expect(screen.getAllByRole("term")[0]!.className).toBe(screen.getAllByRole("term")[1]!.className);
    const markedClasses = [...marked!.classList];
    cleanup();
    render(
      <>
        <Text data-testid="ref" family="mono" numeric>0042</Text>
        <Text data-testid="base">0042</Text>
      </>,
    );
    const base = [...screen.getByTestId("base").classList];
    const added = [...screen.getByTestId("ref").classList].filter((name) => !base.includes(name));
    expect(added.length).toBeGreaterThan(0);
    expect(added.every((name) => markedClasses.includes(name))).toBe(true);
  });

  it("[molecules.description-list.targets] sends ref, native attributes, className and data-testid to the dl and to the item div", () => {
    const listRef = createRef<HTMLDListElement>();
    const itemRef = createRef<HTMLDivElement>();
    render(
      <DescriptionList ref={listRef} id="l" lang="ko" aria-label="Facts" className="mine" data-testid="list">
        <DescriptionList.Item ref={itemRef} id="i" lang="en" className="row" data-testid="item" label="Name">Report</DescriptionList.Item>
      </DescriptionList>,
    );
    const root = screen.getByTestId("list");
    expect(listRef.current).toBe(root);
    expect(root.id).toBe("l");
    expect(root.getAttribute("lang")).toBe("ko");
    expect(root.getAttribute("aria-label")).toBe("Facts");
    expect(root.classList.contains("mine")).toBe(true);
    const item = screen.getByTestId("item");
    expect(itemRef.current).toBe(item);
    expect(item.tagName).toBe("DIV");
    expect(item.id).toBe("i");
    expect(item.classList.contains("row")).toBe(true);
  });

  it("[molecules.description-list.targets] has no items prop, which the type rejects", () => {
    // @ts-expect-error there is no items prop
    render(<DescriptionList items={[]}><DescriptionList.Item label="a">b</DescriptionList.Item></DescriptionList>);
  });
});
