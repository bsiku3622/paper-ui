import { render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Surface } from "../primitives/paint/Surface";
import { THEME_ATTRIBUTE } from "../tokens";
import { PaperProvider } from "./PaperProvider";
import { useResolvedTheme, useTheme } from "./context";
import { usePortalScope, useThemeScope } from "./scope";

const root = document.documentElement;

beforeEach(() => {
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} })));
  vi.spyOn(window, "requestAnimationFrame").mockImplementation(() => 0);
  root.removeAttribute(THEME_ATTRIBUTE);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const withMode = (mode: "light" | "dark") => ({ children }: { children: React.ReactNode }) => (
  <PaperProvider storageKey={null} defaultTheme={mode}>{children}</PaperProvider>
);

describe("theme scope hooks", () => {
  it("[foundations.theme.hooks] useThemeScope gives no scope without a theme, and fixes or inverts the mode around it", () => {
    const none = renderHook(() => useThemeScope(), { wrapper: withMode("dark") });
    expect(none.result.current.mode).toBeUndefined();
    expect(none.result.current.attributes[THEME_ATTRIBUTE]).toBeUndefined();
    none.unmount();
    const inverse = renderHook(() => useThemeScope("inverse"), { wrapper: withMode("dark") });
    expect(inverse.result.current.mode).toBe("light");
    expect(inverse.result.current.attributes[THEME_ATTRIBUTE]).toBe("light");
    inverse.unmount();
    const fixed = renderHook(() => useThemeScope("dark"), { wrapper: withMode("light") });
    expect(fixed.result.current.mode).toBe("dark");
  });

  it("[foundations.theme.hooks] usePortalScope answers the mode of the scope it stands in", () => {
    const page = renderHook(() => usePortalScope(), { wrapper: withMode("light") });
    expect(page.result.current).toEqual({ [THEME_ATTRIBUTE]: "light" });
    page.unmount();
    const Reader = () => {
      const scope = usePortalScope();
      return <span data-testid="portal">{scope[THEME_ATTRIBUTE]}</span>;
    };
    render(<PaperProvider storageKey={null} defaultTheme="light"><Surface theme="dark"><Reader /></Surface></PaperProvider>);
    expect(screen.getByTestId("portal").textContent).toBe("dark");
  });

  it("[foundations.theme.hooks] useTheme().resolved stays the mode of <html> inside a Surface theme, while useResolvedTheme follows the Surface", () => {
    const Reader = () => (
      <span data-testid="both">{useTheme().resolved}|{useResolvedTheme()}</span>
    );
    render(<PaperProvider storageKey={null} defaultTheme="light"><Surface theme="dark"><Reader /></Surface></PaperProvider>);
    expect(screen.getByTestId("both").textContent).toBe("light|dark");
  });
});
