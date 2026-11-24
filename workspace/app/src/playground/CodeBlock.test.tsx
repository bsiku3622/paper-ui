import { fireEvent, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeAll, describe, expect, it } from "vitest";

import { PaperProvider } from "@studio-baeks/paper-ui";

import { CodeBlock } from "./Detail";

beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
});

describe("the Playground code block", () => {
  it("[app.playground.code-panel] puts its actions in a row before the code, so no line of code runs under them", () => {
    const { getByTestId } = render(
      <MemoryRouter>
        <PaperProvider>
          <CodeBlock code={'<FormField label="Name" error="Required" required />'} imports={() => ""} onChange={() => {}} />
        </PaperProvider>
      </MemoryRouter>,
    );
    const block = getByTestId("code-block");
    const code = block.querySelector("pre")!;
    const copy = Array.from(block.querySelectorAll("button")).find((button) => button.textContent === "복사" || button.textContent === "Copy")!;
    expect(copy.compareDocumentPosition(code) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(code.contains(copy)).toBe(false);
  });

  it("says that only props are reflected in the code while the editor is open", () => {
    const { getByTestId, queryByTestId, getByRole } = render(
      <MemoryRouter>
        <PaperProvider>
          <CodeBlock code="<Button />" imports={() => ""} onChange={() => {}} />
        </PaperProvider>
      </MemoryRouter>,
    );
    expect(queryByTestId("code-sync-note")).toBeNull();
    fireEvent.click(getByRole("button", { name: /코드 편집|Edit code/ }));
    expect(getByTestId("code-sync-note").textContent).toMatch(/props만 코드에 반영됩니다|Only props are reflected in the code/);
  });
});
