import { THEME_ATTRIBUTE, type ColorMode, type ThemePreference } from "../tokens";
import { THEME_STORAGE_KEY, holdTransitions, isThemePreference, osModeQuery, readRootMode, resolvePreference, subscribeRootMode } from "./engine";

export type ThemeStoreOptions = {
  storageKey: string | null;
  defaultTheme: ThemePreference;
};

export type ThemeStore = {
  configure: (options: ThemeStoreOptions) => void;
  settle: () => void;
  attach: () => () => void;
  getPreference: () => ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  getMode: () => ColorMode;
  subscribe: (listener: () => void) => () => void;
};

const createThemeStore = (doc: Document | undefined): ThemeStore => {
  const view = doc?.defaultView ?? null;
  const listeners = new Set<() => void>();
  let config: ThemeStoreOptions = { storageKey: THEME_STORAGE_KEY, defaultTheme: "system" };
  let configured = false;
  let reported = false;
  let pending: ThemeStoreOptions | null = null;
  let conflicted = false;
  let preference: ThemePreference | null = null;
  let attached = 0;
  let released = false;
  let before: string | null = null;
  let stopRoot: (() => void) | null = null;
  let stopFollowing: (() => void) | null = null;

  const prefersDark = (): boolean => (doc ? osModeQuery(doc)?.matches : false) ?? false;

  const readStored = (): ThemePreference | null => {
    if (config.storageKey === null || !view) return null;
    try {
      const stored = view.localStorage.getItem(config.storageKey);
      return isThemePreference(stored) ? stored : null;
    } catch {
      return null;
    }
  };

  const persist = (next: ThemePreference): void => {
    if (config.storageKey === null || !view) return;
    try {
      view.localStorage.setItem(config.storageKey, next);
    } catch {
      // Storage can be blocked; the choice then lasts until the page closes.
    }
  };

  const notify = (): void => [...listeners].forEach((listener) => listener());

  const writeRoot = (value: string | null): void => {
    if (!doc) return;
    const root = doc.documentElement;
    if (root.getAttribute(THEME_ATTRIBUTE) === value) return;
    const release = holdTransitions(doc);
    if (value === null) root.removeAttribute(THEME_ATTRIBUTE);
    else root.setAttribute(THEME_ATTRIBUTE, value);
    release();
  };

  const getPreference = (): ThemePreference => (preference ??= readStored() ?? config.defaultTheme);

  const follow = (): void => {
    if (getPreference() !== "system") return;
    writeRoot(resolvePreference("system", prefersDark()));
    notify();
  };

  return {
    configure: (next) => {
      if (!configured || released) {
        config = next;
        configured = true;
        released = false;
        reported = false;
        pending = null;
        conflicted = false;
        preference = null;
        return;
      }
      if (next.storageKey === config.storageKey && next.defaultTheme === config.defaultTheme) return;
      pending = next;
      conflicted = true;
    },

    settle: () => {
      if (!conflicted) return;
      pending = null;
      conflicted = false;
      if (process.env.NODE_ENV === "production" || reported) return;
      reported = true;
      console.error("[paper-ui] A <PaperProvider> storageKey or defaultTheme differs from the one in use. They share one theme store, so the values it attached with win and later changes are ignored.");
    },

    attach: () => {
      if (attached++ === 0) {
        released = false;
        if (pending) {
          config = pending;
          pending = null;
          conflicted = false;
          reported = false;
          preference = null;
        }
        if (doc) {
          before = doc.documentElement.getAttribute(THEME_ATTRIBUTE);
          writeRoot(resolvePreference(getPreference(), prefersDark()));
          const query = osModeQuery(doc);
          query?.addEventListener("change", follow);
          stopFollowing = () => query?.removeEventListener("change", follow);
        }
      }
      let detached = false;
      return () => {
        if (detached) return;
        detached = true;
        if (--attached > 0) return;
        stopFollowing?.();
        stopFollowing = null;
        writeRoot(before);
        preference = null;
        released = true;
      };
    },

    getPreference,

    setPreference: (next) => {
      preference = next;
      persist(next);
      writeRoot(resolvePreference(next, prefersDark()));
      notify();
    },

    getMode: () => (doc ? readRootMode(doc) : "light"),

    subscribe: (listener) => {
      listeners.add(listener);
      if (doc && !stopRoot) stopRoot = subscribeRootMode(doc, notify);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          stopRoot?.();
          stopRoot = null;
        }
      };
    },
  };
};

const stores = new WeakMap<Document, ThemeStore>();

export const getThemeStore = (doc: Document | undefined = typeof document === "undefined" ? undefined : document): ThemeStore => {
  if (!doc) return createThemeStore(undefined);
  let store = stores.get(doc);
  if (!store) {
    store = createThemeStore(doc);
    stores.set(doc, store);
  }
  return store;
};
