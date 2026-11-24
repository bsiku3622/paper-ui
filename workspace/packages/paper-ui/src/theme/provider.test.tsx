import { StrictMode } from "react";
import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useLocale, useMessages } from "../internal/locale";
import { THEME_ATTRIBUTE } from "../tokens";
import { PaperProvider } from "./PaperProvider";
import { useResolvedTheme, useTheme, type ThemeControl } from "./context";

const hosted = vi.hoisted(() => ({ locales: [] as string[] }));
vi.mock("../internal/aria/i18n", async (importOriginal) => {
  const original = await importOriginal<typeof import("../internal/aria/i18n")>();
  return { LocaleHost: (props: Parameters<typeof original.LocaleHost>[0]) => { hosted.locales.push(props.locale); return original.LocaleHost(props); } };
});

const root = document.documentElement;

const mockMedia = (matches: boolean) => {
  const listeners = new Set<() => void>();
  const query = {
    matches,
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  };
  vi.stubGlobal("matchMedia", vi.fn(() => query));
  return { set: (next: boolean) => { query.matches = next; listeners.forEach((listener) => listener()); } };
};

const memoryStorage = () => {
  const data = new Map<string, string>();
  return { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => void data.set(key, value) };
};

beforeEach(() => {
  root.removeAttribute("lang");
  root.removeAttribute("dir");
  hosted.locales.length = 0;
  vi.stubGlobal("localStorage", memoryStorage());
  vi.spyOn(window, "requestAnimationFrame").mockImplementation(() => 0);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  root.removeAttribute(THEME_ATTRIBUTE);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("useTheme", () => {
  it("[foundations.theme.hooks] [primitives.errors.prefix] throws an English error outside <PaperProvider>", () => {
    mockMedia(false);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useTheme())).toThrow("[paper-ui] useTheme must be used inside <PaperProvider>.");
    error.mockRestore();
  });

  it("[foundations.theme.choice-and-mode] [install.provider.use-theme] reads the user's choice and the mode <html> shows, and sets a new choice", () => {
    mockMedia(false);
    const { result } = renderHook(() => useTheme(), { wrapper: ({ children }) => <PaperProvider storageKey={null} defaultTheme="system">{children}</PaperProvider> });
    expect(result.current).toMatchObject({ theme: "system", resolved: "light" });
    act(() => result.current.setTheme("dark"));
    expect(result.current).toMatchObject({ theme: "dark", resolved: "dark" });
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("dark");
  });

  it("[foundations.theme.one-store] gives nested Providers one control", () => {
    mockMedia(false);
    const seen: Record<string, ThemeControl> = {};
    const Probe = ({ name }: { name: string }) => {
      seen[name] = useTheme();
      return null;
    };
    render(
      <PaperProvider storageKey={null} defaultTheme="light">
        <Probe name="outer" />
        <PaperProvider storageKey={null} defaultTheme="light">
          <Probe name="inner" />
        </PaperProvider>
      </PaperProvider>,
    );
    expect(seen.inner).toEqual(seen.outer);
    act(() => seen.inner?.setTheme("dark"));
    expect(seen.outer).toMatchObject({ theme: "dark", resolved: "dark" });
    expect(seen.inner).toEqual(seen.outer);
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("dark");
  });
});

describe("the root attribute", () => {
  it("[foundations.theme.provider] [install.provider.first-screen] draws no element of its own and writes the mode on <html>", () => {
    mockMedia(false);
    const { container } = render(<PaperProvider storageKey={null}><span data-testid="child" /></PaperProvider>);
    expect(screen.getByTestId("child").parentElement).toBe(container);
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("light");
  });

  it("[install.provider.no-primary-color] has no setting for a brand colour", () => {
    mockMedia(false);
    // @ts-expect-error the identity is not a colour, so the Provider takes none
    const element = <PaperProvider primaryColor="tomato" storageKey={null}><span data-testid="child" /></PaperProvider>;
    expect(element).toBeTruthy();
  });

  it("[foundations.theme.provider-options] [install.provider.settings] is written from the choice, which a stored value decides over the default", () => {
    mockMedia(false);
    localStorage.setItem("pui-theme", "dark");
    render(<PaperProvider defaultTheme="light" />);
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("dark");
  });

  it("[foundations.theme.one-store] is restored when the last Provider unmounts, and not before", () => {
    mockMedia(false);
    root.setAttribute(THEME_ATTRIBUTE, "dark");
    const outer = render(
      <PaperProvider storageKey={null} defaultTheme="light">
        <PaperProvider storageKey={null} defaultTheme="light" />
      </PaperProvider>,
    );
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("light");
    const sibling = render(<PaperProvider storageKey={null} defaultTheme="light" />);
    outer.unmount();
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("light");
    sibling.unmount();
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("dark");
  });

  it("[foundations.theme.one-store] takes the configuration of a Provider that replaces the old one by key", () => {
    mockMedia(false);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    let control: ThemeControl | undefined;
    const Probe = () => {
      control = useTheme();
      return null;
    };
    const { rerender } = render(<PaperProvider key="a" storageKey="A" defaultTheme="dark"><Probe /></PaperProvider>);
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("dark");
    rerender(<PaperProvider key="b" storageKey="B" defaultTheme="light"><Probe /></PaperProvider>);
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("light");
    expect(control).toMatchObject({ theme: "light", resolved: "light" });
    act(() => control?.setTheme("dark"));
    expect(localStorage.getItem("B")).toBe("dark");
    expect(localStorage.getItem("A")).toBeNull();
    expect(error).not.toHaveBeenCalled();
  });

  it("[foundations.theme.one-store] ignores a changed defaultTheme on one mounted Provider and says so once", () => {
    mockMedia(false);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { rerender } = render(<PaperProvider storageKey={null} defaultTheme="dark" />);
    rerender(<PaperProvider storageKey={null} defaultTheme="light" />);
    rerender(<PaperProvider storageKey={null} defaultTheme="light" />);
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("dark");
    expect(error).toHaveBeenCalledTimes(1);
  });

  it("[foundations.theme.one-store] is removed again on unmount when there was none, and survives StrictMode's second mount", () => {
    mockMedia(false);
    const view = render(<StrictMode><PaperProvider storageKey={null} defaultTheme="dark" /></StrictMode>);
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("dark");
    view.unmount();
    expect(root.hasAttribute(THEME_ATTRIBUTE)).toBe(false);
  });

  it("[foundations.theme.choice-and-mode] [install.provider.settings] follows the OS under system, and not under a chosen mode", () => {
    const media = mockMedia(false);
    const { result } = renderHook(() => useTheme(), { wrapper: ({ children }) => <PaperProvider storageKey={null}>{children}</PaperProvider> });
    act(() => media.set(true));
    expect(result.current.resolved).toBe("dark");
    act(() => result.current.setTheme("light"));
    act(() => media.set(false));
    act(() => media.set(true));
    expect(result.current.resolved).toBe("light");
  });

  it("[foundations.theme.storage] keeps the choice under the Provider's storageKey, and none with null", () => {
    mockMedia(false);
    const { result } = renderHook(() => useTheme(), { wrapper: ({ children }) => <PaperProvider storageKey="app-theme">{children}</PaperProvider> });
    act(() => result.current.setTheme("dark"));
    expect(localStorage.getItem("app-theme")).toBe("dark");
    expect(localStorage.getItem("pui-theme")).toBeNull();
  });
});

describe("an attribute written before the Provider attaches", () => {
  it("[foundations.theme.server-write] stays when it matches the Provider's defaultTheme, and is rewritten when it does not", () => {
    mockMedia(false);
    root.setAttribute(THEME_ATTRIBUTE, "dark");
    const matching = render(<PaperProvider storageKey={null} defaultTheme="dark"><span /></PaperProvider>);
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("dark");
    matching.unmount();
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("dark");
    render(<PaperProvider storageKey={null} defaultTheme="light"><span /></PaperProvider>);
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("light");
  });

  it("[foundations.theme.server-write] lets the stored choice beat both the attribute and defaultTheme, and lets `system` follow the OS", () => {
    mockMedia(false);
    localStorage.setItem("pui-theme", "light");
    root.setAttribute(THEME_ATTRIBUTE, "dark");
    const stored = render(<PaperProvider defaultTheme="dark"><span /></PaperProvider>);
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("light");
    stored.unmount();
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("dark");
    render(<PaperProvider storageKey={null} defaultTheme="system"><span /></PaperProvider>);
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("light");
  });
});

describe("useResolvedTheme", () => {
  it("[foundations.theme.one-store] outside a Provider reads <html>, and follows its changes", async () => {
    mockMedia(false);
    root.setAttribute(THEME_ATTRIBUTE, "dark");
    const { result } = renderHook(() => useResolvedTheme());
    expect(result.current).toBe("dark");
    act(() => root.setAttribute(THEME_ATTRIBUTE, "light"));
    await waitFor(() => expect(result.current).toBe("light"));
  });

  it("[foundations.theme.hooks] outside a Provider and with no attribute reads what the OS prefers", () => {
    const media = mockMedia(true);
    const { result } = renderHook(() => useResolvedTheme());
    expect(result.current).toBe("dark");
    act(() => media.set(false));
    expect(result.current).toBe("light");
  });

  it("[foundations.theme.external-writer] inside a Provider reads the mode <html> shows, an external write included", async () => {
    mockMedia(false);
    const { result } = renderHook(() => useResolvedTheme(), { wrapper: ({ children }) => <PaperProvider storageKey={null} defaultTheme="light">{children}</PaperProvider> });
    expect(result.current).toBe("light");
    act(() => root.setAttribute(THEME_ATTRIBUTE, "dark"));
    await waitFor(() => expect(result.current).toBe("dark"));
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("dark");
  });
});

describe("a server render", () => {
  const fresh = async () => {
    vi.resetModules();
    const [{ PaperProvider: Provider }, { useResolvedTheme: useMode, useTheme: useControl }] = await Promise.all([import("./PaperProvider"), import("./context")]);
    const Readout = () => {
      const { theme, resolved } = useControl();
      return <>{theme}/{resolved}</>;
    };
    return { Provider, Readout, Mode: () => <>{useMode()}</> };
  };

  it("[foundations.theme.server-render] [install.runtime.environments] answers with the default theme, light for system, wraps nothing and writes nothing", async () => {
    mockMedia(true);
    const dark = await fresh();
    expect(renderToStaticMarkup(<dark.Provider defaultTheme="dark"><dark.Readout /></dark.Provider>)).toBe("dark/dark");
    const system = await fresh();
    expect(renderToStaticMarkup(<system.Provider defaultTheme="system"><system.Readout /></system.Provider>)).toBe("system/light");
    expect(root.hasAttribute(THEME_ATTRIBUTE)).toBe(false);
  });

  it("[foundations.theme.server-render] reads light outside a Provider, whatever <html> shows", async () => {
    mockMedia(true);
    root.setAttribute(THEME_ATTRIBUTE, "dark");
    const { Mode } = await fresh();
    expect(renderToStaticMarkup(<Mode />)).toBe("light");
  });
});

describe("the stylesheet warning", () => {
  it("[install.styles.provider-warning] is logged once in development when styles.css is missing", async () => {
    mockMedia(false);
    vi.resetModules();
    const { PaperProvider: Fresh } = await import("./PaperProvider");
    const warn = vi.mocked(console.warn);
    warn.mockClear();
    render(<Fresh storageKey={null} />).unmount();
    render(<Fresh storageKey={null} />).unmount();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[0]).toContain("styles.css");
  });
});

describe("the source variable check", () => {
  const withUnknownName = () => {
    const sheet = document.createElement("style");
    sheet.textContent = ".dense { --pui-shape-nope: 1px; }";
    document.head.append(sheet);
    return sheet;
  };
  const toldAbout = () => vi.mocked(console.warn).mock.calls.filter(([message]) => String(message).includes("--pui-shape-nope"));

  it("[foundations.override.unknown-warning] runs once, at the first Provider's mount in development", async () => {
    mockMedia(false);
    vi.resetModules();
    const { PaperProvider: Fresh } = await import("./PaperProvider");
    const sheet = withUnknownName();
    render(<Fresh storageKey={null} />).unmount();
    render(<Fresh storageKey={null} />).unmount();
    expect(toldAbout()).toHaveLength(1);
    expect(toldAbout()[0]![0]).toMatch(/^\[paper-ui\] /);
    sheet.remove();
  });

  it("[foundations.override.unknown-warning] does not run in production", async () => {
    mockMedia(false);
    vi.resetModules();
    vi.stubEnv("NODE_ENV", "production");
    const { PaperProvider: Fresh } = await import("./PaperProvider");
    const sheet = withUnknownName();
    render(<Fresh storageKey={null} />).unmount();
    expect(toldAbout()).toEqual([]);
    sheet.remove();
    vi.unstubAllEnvs();
  });
});

describe("locale", () => {
  const Probe = ({ id = "probe" }: { id?: string }) => {
    const messages = useMessages();
    return <output data-testid={id}>{`${useLocale()}|${messages.clear}|${messages.showPassword}|${messages.loading}`}</output>;
  };
  const probe = (id = "probe") => screen.getByTestId(id).textContent;

  it("[primitives.locale.resolution] takes the Provider's locale, else <html lang>, else English", () => {
    mockMedia(false);
    const view = render(<Probe />);
    expect(probe()).toBe("en|Clear|Show password|Loading");
    view.unmount();
    root.setAttribute("lang", "ko");
    const fromHtml = render(<Probe />);
    expect(probe()).toBe("ko|지우기|비밀번호 보기|불러오는 중");
    fromHtml.unmount();
    render(<PaperProvider storageKey={null} locale="en-GB"><Probe /></PaperProvider>);
    expect(probe()).toBe("en-GB|Clear|Show password|Loading");
  });

  it("[primitives.locale.resolution] renders under a tag Intl would reject: an underscore reads as a dash, anything else as English", () => {
    root.setAttribute("lang", "ko_KR");
    const fromHtml = render(<PaperProvider storageKey={null}><Probe /></PaperProvider>);
    expect(probe()).toBe("ko-KR|지우기|비밀번호 보기|불러오는 중");
    fromHtml.unmount();
    root.setAttribute("lang", "x-klingon");
    const garbage = render(<PaperProvider storageKey={null}><Probe /></PaperProvider>);
    expect(probe()).toBe("en|Clear|Show password|Loading");
    garbage.unmount();
    root.removeAttribute("lang");
    const given = render(<PaperProvider storageKey={null} locale="ar_EG"><Probe /></PaperProvider>);
    expect(probe()).toContain("ar-EG|");
    expect([root.getAttribute("lang"), root.getAttribute("dir")]).toEqual(["ar-EG", "rtl"]);
    given.unmount();
    render(<PaperProvider storageKey={null} locale="not a tag"><Probe /></PaperProvider>);
    expect(probe()).toContain("en|");
    expect([root.getAttribute("lang"), root.getAttribute("dir")]).toEqual(["en", "ltr"]);
  });

  it("[primitives.locale.resolution] follows <html lang> while no Provider sets a locale", async () => {
    render(<PaperProvider storageKey={null}><Probe /></PaperProvider>);
    expect(probe()).toContain("en|");
    act(() => root.setAttribute("lang", "ko"));
    await waitFor(() => expect(probe()).toContain("ko|"));
  });

  it("[primitives.locale.resolution] lets a Provider inside another keep the locale and the words it does not set", () => {
    mockMedia(false);
    render(
      <PaperProvider storageKey={null} locale="ko" messages={{ clear: "비우기" }}>
        <PaperProvider storageKey={null} messages={{ loading: "기다리는 중" }}><Probe /></PaperProvider>
      </PaperProvider>,
    );
    expect(probe()).toBe("ko|비우기|비밀번호 보기|기다리는 중");
  });

  it("[primitives.locale.messages] picks the catalog of the locale's language, English for any other, and lets the Provider override a key", () => {
    mockMedia(false);
    const catalogs: Array<[string, string]> = [["ko", "지우기"], ["ko-KR", "지우기"], ["en", "Clear"], ["en-US", "Clear"], ["fr", "Clear"], ["fr-CA", "Clear"]];
    for (const [locale, clear] of catalogs) {
      const view = render(<PaperProvider storageKey={null} locale={locale}><Probe /></PaperProvider>);
      expect(probe().split("|")[1], locale).toBe(clear);
      view.unmount();
    }
    render(<PaperProvider storageKey={null} locale="fr" messages={{ showPassword: "Voir le mot de passe" }}><Probe /></PaperProvider>);
    expect(probe()).toBe("fr|Clear|Voir le mot de passe|Loading");
  });

  it("[primitives.locale.document] writes <html lang> and <html dir> only when a locale is passed, and gives them back", () => {
    mockMedia(false);
    render(<PaperProvider storageKey={null}><Probe /></PaperProvider>).unmount();
    expect([root.hasAttribute("lang"), root.hasAttribute("dir")]).toEqual([false, false]);
    root.setAttribute("lang", "ja");
    const kept = render(<PaperProvider storageKey={null}><Probe /></PaperProvider>);
    expect([root.getAttribute("lang"), root.hasAttribute("dir")]).toEqual(["ja", false]);
    kept.unmount();
    const ar = render(<PaperProvider storageKey={null} locale="ar"><Probe /></PaperProvider>);
    expect([root.getAttribute("lang"), root.getAttribute("dir")]).toEqual(["ar", "rtl"]);
    ar.rerender(<PaperProvider storageKey={null} locale="ko"><Probe /></PaperProvider>);
    expect([root.getAttribute("lang"), root.getAttribute("dir")]).toEqual(["ko", "ltr"]);
    ar.unmount();
    expect([root.getAttribute("lang"), root.hasAttribute("dir")]).toEqual(["ja", false]);
  });

  it("[primitives.locale.document] lets only the outermost Provider write <html lang> and <html dir>, and an inner locale speaks for its subtree alone", () => {
    mockMedia(false);
    const view = render(
      <PaperProvider storageKey={null} locale="ko">
        <PaperProvider storageKey={null} locale="ar" messages={{ clear: "مسح" }}><Probe /></PaperProvider>
      </PaperProvider>,
    );
    expect([root.getAttribute("lang"), root.getAttribute("dir")]).toEqual(["ko", "ltr"]);
    expect(probe()).toContain("ar|مسح");
    view.rerender(
      <PaperProvider storageKey={null} locale="ko">
        <PaperProvider storageKey={null} locale="he"><Probe /></PaperProvider>
      </PaperProvider>,
    );
    expect([root.getAttribute("lang"), root.getAttribute("dir")]).toEqual(["ko", "ltr"]);
    expect(probe()).toContain("he|");
    view.unmount();
    expect([root.hasAttribute("lang"), root.hasAttribute("dir")]).toEqual([false, false]);
    root.setAttribute("lang", "ja");
    render(
      <PaperProvider storageKey={null}>
        <PaperProvider storageKey={null} locale="ar"><Probe /></PaperProvider>
      </PaperProvider>,
    );
    expect([root.getAttribute("lang"), root.hasAttribute("dir")]).toEqual(["ja", false]);
    expect(probe()).toContain("ar|");
  });

  it("[primitives.locale.document] survives StrictMode's second mount", () => {
    mockMedia(false);
    const view = render(<StrictMode><PaperProvider storageKey={null} locale="he"><Probe /></PaperProvider></StrictMode>);
    expect([root.getAttribute("lang"), root.getAttribute("dir")]).toEqual(["he", "rtl"]);
    view.unmount();
    expect([root.hasAttribute("lang"), root.hasAttribute("dir")]).toEqual([false, false]);
  });

  it("[primitives.locale.resolution] hands the React Aria adapter the locale in force", () => {
    mockMedia(false);
    render(<PaperProvider storageKey={null} locale="ko"><Probe /></PaperProvider>).unmount();
    expect(new Set(hosted.locales)).toEqual(new Set(["ko"]));
    hosted.locales.length = 0;
    render(<PaperProvider storageKey={null}><Probe /></PaperProvider>).unmount();
    expect(new Set(hosted.locales)).toEqual(new Set(["en"]));
    hosted.locales.length = 0;
    root.setAttribute("lang", "ko");
    render(<PaperProvider storageKey={null}><Probe /></PaperProvider>).unmount();
    expect(new Set(hosted.locales)).toEqual(new Set(["ko"]));
  });

  it("[primitives.locale.resolution] answers a server render with the locale it was given, else English, and writes nothing", () => {
    mockMedia(false);
    root.setAttribute("lang", "ko");
    expect(renderToStaticMarkup(<PaperProvider storageKey={null} locale="ko"><Probe /></PaperProvider>)).toContain("ko|지우기");
    expect(renderToStaticMarkup(<PaperProvider storageKey={null}><Probe /></PaperProvider>)).toContain("en|Clear");
    expect(root.getAttribute("lang")).toBe("ko");
  });
});

describe("the sources a Provider is given", () => {
  it("[install.provider.source-overrides] writes the sources it is given as one rule on the root, follows a change, and takes it away", () => {
    mockMedia(false);
    const rules = () => [...document.head.querySelectorAll("style[data-pui-overrides]")].map((style) => style.textContent);
    const { rerender, unmount } = render(<PaperProvider storageKey={null} shape={{ radius: { control: { md: "10px" } } }} typography={undefined}><span /></PaperProvider>);
    expect(rules()).toEqual([":root{--pui-shape-radius-control-md:10px}"]);
    rerender(<PaperProvider storageKey={null} shape={{ radius: { control: { md: "6px" } } }} layout={{ container: { content: "80rem" } }}><span /></PaperProvider>);
    expect(rules()).toEqual([":root{--pui-shape-radius-control-md:6px;--pui-layout-container-content:80rem}"]);
    rerender(<PaperProvider storageKey={null}><span /></PaperProvider>);
    expect(rules()).toEqual([]);
    rerender(<PaperProvider storageKey={null} shape={{ radius: { control: { md: "4px" } } }}><span /></PaperProvider>);
    unmount();
    expect(rules()).toEqual([]);
  });

  it("[install.provider.source-overrides] lets an inner Provider's rule come later, so it wins", () => {
    mockMedia(false);
    render(<PaperProvider storageKey={null} shape={{ radius: { control: { md: "1px" } } }}><PaperProvider storageKey={null} shape={{ radius: { control: { md: "2px" } } }}><span /></PaperProvider></PaperProvider>);
    expect([...document.head.querySelectorAll("style[data-pui-overrides]")].map((style) => style.textContent)).toEqual([":root{--pui-shape-radius-control-md:1px}", ":root{--pui-shape-radius-control-md:2px}"]);
  });

  it("[foundations.theme.boot-required-for-overrides] writes colour overrides under the theme attribute, and the rule exists only after the Provider mounts", () => {
    mockMedia(false);
    const rules = () => [...document.head.querySelectorAll("style[data-pui-overrides]")].map((style) => style.textContent ?? "");
    expect(rules()).toEqual([]);
    render(<PaperProvider storageKey={null} color={{ dark: { bg: { canvas: "red" } } }}><span /></PaperProvider>);
    const [rule] = rules();
    expect(rule).toContain('[data-pui-theme="dark"]');
    expect(rule).not.toMatch(/^:root\{/);
  });

  it("[install.provider.source-overrides] draws the same markup on the server and writes nothing there", () => {
    expect(renderToStaticMarkup(<PaperProvider storageKey={null} shape={{ radius: { control: { md: "10px" } } }}><span>x</span></PaperProvider>)).toBe("<span>x</span>");
  });
});
