import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { SiteLocaleProvider } from "../site/locale";
import { Contents, MIN_HEADINGS, headingsOf } from "./Contents";
import { Prose } from "./Prose";

const SOURCE = `# Title

## Alpha \`code\`

### Inside

\`\`\`md
## Not a heading
\`\`\`

## Beta

## Beta

## 한국어 제목

## [Linked](x.md) end
`;

describe("headingsOf", () => {
  it("lists the h2 headings of a body with the ids the rendered body gives them", () => {
    const headings = headingsOf(SOURCE);
    expect(headings.map(({ text }) => text)).toEqual(["Alpha code", "Beta", "Beta", "한국어 제목", "Linked end"]);
    const { container } = render(<MemoryRouter><Prose file="atoms/README.md">{SOURCE}</Prose></MemoryRouter>);
    for (const { id } of headings) expect(container.querySelector(`h2[id="${id}"]`), id).not.toBeNull();
    expect(headings.map(({ id }) => id)).toContain("beta-1");
  });
});

describe("Contents", () => {
  const renderIn = (source: string, locale?: "ko" | "en") => render(<MemoryRouter><SiteLocaleProvider initial={locale}><Contents>{source}</Contents></SiteLocaleProvider></MemoryRouter>);

  it("links each heading in a nav named in both languages", () => {
    renderIn(SOURCE, "ko");
    const nav = screen.getByRole("navigation", { name: "이 페이지의 목차" });
    expect(nav.querySelectorAll("a")).toHaveLength(5);
    expect(nav.querySelector('a[href="#beta-1"]')).not.toBeNull();
  });

  it("is named in English for the English site", () => {
    renderIn(SOURCE, "en");
    expect(screen.getByRole("navigation", { name: "Contents of this page" })).toBeTruthy();
  });

  it("draws nothing for a body with fewer than the minimum of h2 headings", () => {
    const few = Array.from({ length: MIN_HEADINGS - 1 }, (_, index) => `## Part ${index}\n`).join("\n");
    renderIn(few);
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});
