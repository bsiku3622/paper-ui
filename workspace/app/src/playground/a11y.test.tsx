import { render } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";

import { PaperProvider, SegmentControl, Switch } from "@studio-baeks/paper-ui";

import { ROLE_KEYS, keysOf, walkPreview } from "./a11y";

beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
});

const rowsOf = (html: string) => {
  const root = document.createElement("div");
  root.innerHTML = html;
  document.body.append(root);
  const rows = walkPreview(root);
  root.remove();
  return rows;
};

describe("the keyboard and roles walker", () => {
  it("[app.playground.a11y-panel] lists a button with its text as the name, its aria attributes and its tab stop", () => {
    const [row] = rowsOf('<button aria-pressed="true" aria-expanded="false">Save</button>');
    expect(row).toEqual({ role: "button", name: "Save", aria: ['aria-pressed="true"', 'aria-expanded="false"'], tab: 1 });
  });

  it("[app.playground.a11y-panel] names a switch by its label and a control by aria-labelledby before aria-label", () => {
    const rows = rowsOf('<label for="a">Notify me</label><input id="a" type="checkbox" role="switch"><span id="t">Title</span><div role="tablist" aria-labelledby="t" aria-label="ignored"></div>');
    expect(rows.map(({ role, name }) => [role, name])).toEqual([["switch", "Notify me"], ["tablist", "Title"]]);
  });

  it("[app.playground.a11y-panel] counts only the real tab stops: tabindex -1, disabled and radios other than the checked one are not", () => {
    const rows = rowsOf('<button>a</button><button tabindex="-1">b</button><button disabled>c</button><input type="radio" name="g"><input type="radio" name="g" checked><div role="tab" tabindex="0">t</div>');
    expect(rows.map((row) => row.tab)).toEqual([1, null, null, null, 2, 3]);
  });

  it("[app.playground.a11y-panel] leaves out what is inert, aria-hidden or hidden", () => {
    const rows = rowsOf('<div inert><button>a</button></div><div aria-hidden="true"><button>b</button></div><div hidden><button>c</button></div><button>d</button>');
    expect(rows.map((row) => row.name)).toEqual(["d"]);
  });

  it("[app.playground.a11y-panel] numbers a positive tabindex first and gives a link role only to an a with an href", () => {
    const rows = rowsOf('<button>a</button><button tabindex="2">b</button><button tabindex="1">c</button><a tabindex="0">x</a><a href="#">y</a>');
    expect(rows.map((row) => row.tab)).toEqual([3, 2, 1, 4, 5]);
    expect(rows.map((row) => row.role)).toEqual(["button", "button", "button", "", "link"]);
  });

  it("[app.playground.a11y-panel] joins the text of a tab and its badge with a space and shows an id reference as the attribute alone", () => {
    const [row] = rowsOf('<button role="tab" aria-controls="p-1"><span>Files</span><span>12</span></button>');
    expect(row?.name).toBe("Files 12");
    expect(row?.aria).toEqual(["aria-controls"]);
  });

  it("[app.playground.a11y-panel] skips an element the engine reports as not visible", () => {
    const original = Object.getOwnPropertyDescriptor(Element.prototype, "checkVisibility");
    Element.prototype.checkVisibility = function (this: Element) {
      return this.id !== "gone";
    };
    try {
      const rows = rowsOf('<button id="gone">a</button><button>b</button>');
      expect(rows.map((row) => row.name)).toEqual(["b"]);
    } finally {
      if (original) Object.defineProperty(Element.prototype, "checkVisibility", original);
      else Reflect.deleteProperty(Element.prototype, "checkVisibility");
    }
  });

  it("[app.playground.a11y-panel] reads a switch with its label and a SegmentControl from the real parts", () => {
    const { container } = render(
      <PaperProvider>
        <Switch aria-label="Alerts" />
        <SegmentControl aria-label="Period" defaultValue="a">
          <SegmentControl.Item value="a">Day</SegmentControl.Item>
          <SegmentControl.Item value="b">Week</SegmentControl.Item>
        </SegmentControl>
      </PaperProvider>,
    );
    const rows = walkPreview(container);
    expect(rows.find((row) => row.role === "switch")?.name).toBe("Alerts");
    expect(rows.some((row) => row.role === "radiogroup" && row.name === "Period")).toBe(true);
    expect(rows.filter((row) => row.role === "radio").map((row) => row.name)).toEqual(["Day", "Week"]);
    expect(rows.filter((row) => row.role === "radio" && row.tab !== null)).toHaveLength(1);
  });

  it("[app.playground.a11y-panel] derives keys by role and lets an entry's own keys replace them", () => {
    const rows = rowsOf('<button>a</button><div role="switch" tabindex="0"></div><div role="status">hi</div>');
    expect(keysOf(rows).map((line) => line.role)).toEqual(expect.arrayContaining(["button", "switch", "status"]));
    const own = [{ key: "Q", action: { ko: "가", en: "Goes" } }];
    expect(keysOf(rows, own)).toEqual([{ role: "—", ...own[0] }]);
  });

  it("[app.playground.a11y-panel] has a key row for every role the Components and Molecules expose", () => {
    for (const role of ["tablist", "tab", "tabpanel", "toolbar", "status", "alert", "navigation", "img", "dialog", "alertdialog", "button", "switch", "checkbox", "radiogroup", "listbox", "combobox"]) expect(ROLE_KEYS[role], role).toBeDefined();
  });
});
