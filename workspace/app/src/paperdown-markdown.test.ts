import { describe, expect, it } from "vitest";

import { markdownToHtml, safeUrl } from "../../demos/src/apps/paperdown/lib/markdown";

describe("paperdown links", () => {
  it.each(["https://paper-ui.studiobaeks.com/a?b=1&c=2", "http://example.com", "mailto:a@b.kr", "/docs/atoms", "./note", "../note", "#section", "note.md", "?q=1"])("accepts %s", (url) => {
    expect(markdownToHtml(`[x](${url})`)).toContain("<a href=");
    expect(markdownToHtml(`![y](${url})`)).toContain("<img");
  });

  it.each(["javascript:alert", "JavaScript:alert", "JAVASCRIPT:alert", "&#106;avascript:alert", "java&#9;script:alert", "data:text/html,x", "DATA:text/html,x", "vbscript:x", "file:///etc/passwd"])("rejects %s", (url) => {
    expect(markdownToHtml(`[x](${url})`)).toBe("<p>x</p>");
    expect(markdownToHtml(`a ![y](${url}) b`)).toBe("<p>a y b</p>");
    expect(markdownToHtml(`![y](${url})`)).toBe("<p>y</p>");
  });

  it("rejects a scheme hidden by whitespace", () => {
    expect(safeUrl("java\tscript:alert")).toBeNull();
  });

  it("keeps a safe link and image as they were", () => {
    expect(markdownToHtml("[문서](https://example.com/a)")).toBe('<p><a href="https://example.com/a" rel="noopener noreferrer">문서</a></p>');
    expect(markdownToHtml("![그림](/img/a.png)")).toBe('<img src="/img/a.png" alt="그림">');
  });
});
