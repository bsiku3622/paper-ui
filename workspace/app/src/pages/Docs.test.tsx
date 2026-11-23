import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { loadDocBody } from "../docs/content";
import { SiteLocaleProvider, useSiteLocale } from "../site/locale";
import { Docs } from "./Docs";

vi.mock("../docs/content", () => ({ loadDocBody: vi.fn() }));
const load = vi.mocked(loadDocBody);

const ToEnglish = () => {
  const { setLocale } = useSiteLocale();
  return <button onClick={() => setLocale("en")}>to-en</button>;
};

const mount = (entry = "/docs/get-started/install") =>
  render(<SiteLocaleProvider initial="ko"><MemoryRouter initialEntries={[entry]}><ToEnglish /><Docs /></MemoryRouter></SiteLocaleProvider>);

beforeEach(() => {
  load.mockReset();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {} });
});

describe("Docs", () => {
  it("scrolls past a hash that is not valid percent-encoding instead of throwing", async () => {
    load.mockResolvedValue({ body: "# Install\n\ntext", translated: false });
    for (const hash of ["#%", "#%E0%A4%A"]) {
      const { unmount } = mount(`/docs/get-started/install${hash}`);
      expect(await screen.findByText("text")).toBeTruthy();
      unmount();
    }
  });

  it("says so and offers a retry when the page fails to load", async () => {
    load.mockRejectedValueOnce(new Error("chunk"));
    mount();
    expect(await screen.findByText("문서를 불러오지 못했습니다.")).toBeTruthy();
    load.mockResolvedValue({ body: "# Install\n\ntext", translated: false });
    fireEvent.click(screen.getByRole("button", { name: "다시 시도" }));
    expect(await screen.findByText("text")).toBeTruthy();
    expect(screen.queryByText("문서를 불러오지 못했습니다.")).toBeNull();
  });

  it("keeps the shown page until the other language arrives", async () => {
    load.mockResolvedValueOnce({ body: "ko body", translated: false });
    mount();
    expect(await screen.findByText("ko body")).toBeTruthy();
    let finish: (value: { body: string; translated: boolean }) => void = () => {};
    load.mockReturnValueOnce(new Promise((resolve) => { finish = resolve; }));
    fireEvent.click(screen.getByText("to-en"));
    expect(screen.getByText("ko body")).toBeTruthy();
    expect(screen.queryByText("Loading…")).toBeNull();
    await act(async () => finish({ body: "en body", translated: true }));
    await waitFor(() => expect(screen.getByText("en body")).toBeTruthy());
    expect(screen.queryByText("ko body")).toBeNull();
  });
});
