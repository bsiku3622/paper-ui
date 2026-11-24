import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { parseDoc } from "./parse";
import { Prose } from "./Prose";

const DOCS_DIR = join(import.meta.dirname, "../../../../docs");
const DOC_FILES = readdirSync(DOCS_DIR, { recursive: true, encoding: "utf-8" }).filter((path) => path.endsWith(".md")).map((path) => path.split("\\").join("/")).sort();

const SOURCE = `## Links

[same doc](#links) · [sibling](states.md) · [up and over](../foundations/color.md#accent--variant) · [app](/playground/button) · [outside](https://example.com/guide)

| name | role |
| --- | --- |
| Button | action |
`;

const renderProse = () => render(<MemoryRouter><Prose file="atoms/README.md">{SOURCE}</Prose></MemoryRouter>);

describe("Prose", () => {
  it("sends each link where resolveDocHref says", () => {
    renderProse();
    const href = (name: string) => screen.getByRole("link", { name }).getAttribute("href");
    expect(href("same doc")).toBe("#links");
    expect(href("sibling")).toBe("/docs/atoms/states");
    expect(href("up and over")).toBe("/docs/foundations/color#accent--variant");
    expect(href("app")).toBe("/playground/button");
    expect(href("outside")).toBe("https://example.com/guide");
  });

  it("opens only the outside link in a new tab", () => {
    renderProse();
    const outside = screen.getByRole("link", { name: "outside" });
    expect(outside.getAttribute("target")).toBe("_blank");
    expect(outside.getAttribute("rel")).toBe("noreferrer");
    for (const name of ["same doc", "sibling", "up and over", "app"]) expect(screen.getByRole("link", { name }).getAttribute("target"), name).toBeNull();
  });

  it("gives headings an id and keeps each table in a scroll wrapper", () => {
    const { container } = renderProse();
    expect(screen.getByRole("heading", { name: /^Links/ }).id).toBe("links");
    const table = container.querySelector("[data-testid=prose] > [data-testid=prose-table] > table");
    expect(table?.querySelectorAll("tr")).toHaveLength(2);
    expect(container.querySelectorAll("table")).toHaveLength(1);
  });

  it("keeps the comments that mark a generated block out of the page", () => {
    const { container } = render(<MemoryRouter><Prose file="atoms/README.md">{"before <!-- generated:x --><!-- note -->inside<!-- /generated:x --> after\n\n<!-- generated:y -->\n| a |\n| - |\n| b |\n<!-- /generated:y -->\n"}</Prose></MemoryRouter>);
    expect(container.innerHTML).not.toMatch(/<!--|&lt;|generated|note/);
    expect(container.querySelector("p")?.textContent).toBe("before inside after");
    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);
  });

  it.each(DOC_FILES)("shows no HTML comment from %s", (file) => {
    const body = parseDoc(readFileSync(join(DOCS_DIR, file), "utf-8")).body;
    const { container } = render(<MemoryRouter><Prose file={file}>{body}</Prose></MemoryRouter>);
    expect(container.innerHTML).not.toMatch(/<!--|&lt;!--/);
    expect(container.textContent).not.toContain("generated:");
  });
});

afterEach(() => vi.restoreAllMocks());

describe("Prose scroll boxes", () => {
  it("makes a code block and a table that overflow focusable regions with a name, and leaves the rest alone", () => {
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(500);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(100);
    const { container } = render(<MemoryRouter><Prose file="atoms/README.md" lang="en">{"```\nlong line\n```\n\n| a |\n| - |\n| b |\n"}</Prose></MemoryRouter>);
    const pre = container.querySelector("pre")!;
    expect(pre.getAttribute("tabindex")).toBe("0");
    expect(pre.getAttribute("role")).toBe("region");
    expect(pre.getAttribute("aria-label")).toBe("Code (scrolls sideways)");
    expect(container.querySelector("[data-testid=prose-table]")?.getAttribute("aria-label")).toBe("Table (scrolls sideways)");
  });

  it("leaves a block that fits out of the tab order", () => {
    const { container } = render(<MemoryRouter><Prose file="atoms/README.md">{"```\nshort\n```\n"}</Prose></MemoryRouter>);
    expect(container.querySelector("pre")?.hasAttribute("tabindex")).toBe(false);
  });
});

describe("Prose anchors and copy", () => {
  const SOURCE_WITH = "## Alpha\n\n### Inner `code`\n\n#### Skipped\n\n```ts\nconst a = 1;\nconst b = 2;\n```\n";

  it("[app.docs.anchors] puts a named # link to its own id in each h2 and h3, in the language of the doc", () => {
    const { container } = render(<MemoryRouter><Prose file="atoms/README.md" lang="en">{SOURCE_WITH}</Prose></MemoryRouter>);
    for (const heading of container.querySelectorAll("h2, h3")) {
      const link = heading.querySelector("a")!;
      expect(link.getAttribute("href")).toBe(`#${heading.id}`);
      expect(link.textContent).toBe("#");
    }
    expect(screen.getByRole("link", { name: "Link to Alpha" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Link to Inner code" })).toBeTruthy();
    expect(container.querySelector("h4 a")).toBeNull();
  });

  it("[app.docs.anchors] names the link in Korean for a Korean doc", () => {
    render(<MemoryRouter><Prose file="atoms/README.md" lang="ko">{"## 알파\n"}</Prose></MemoryRouter>);
    expect(screen.getByRole("link", { name: "알파 제목으로 가는 링크" })).toBeTruthy();
  });

  it("[app.docs.code-copy] puts the text of the block on the clipboard and says it was copied", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    const { container } = render(<MemoryRouter><Prose file="atoms/README.md" lang="en">{SOURCE_WITH}</Prose></MemoryRouter>);
    const button = screen.getByRole("button", { name: "Copy code" });
    expect(container.querySelector("[data-testid=prose-code]")?.contains(button)).toBe(true);
    fireEvent.click(button);
    await waitFor(() => expect(button.textContent).toBe("Copied"));
    expect(writeText).toHaveBeenCalledWith("const a = 1;\nconst b = 2;");
    expect(screen.getByRole("status").textContent).toBe("Copied");
  });

  it("[app.docs.code-copy] gives each code block its own button", () => {
    render(<MemoryRouter><Prose file="atoms/README.md" lang="ko">{"```\na\n```\n\n```\nb\n```\n"}</Prose></MemoryRouter>);
    expect(screen.getAllByRole("button", { name: "코드 복사" })).toHaveLength(2);
  });
});
