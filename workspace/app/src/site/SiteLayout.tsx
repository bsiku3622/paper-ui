import { Suspense, useEffect, useRef, useState } from "react";
import { Outlet, ScrollRestoration, useLocation } from "react-router-dom";

import { Box, Text, announce } from "@studio-baeks/paper-ui";

import { DocsNav } from "../docs/DocsNav";
import { joinClass } from "../joinClass";
import { PlaygroundNav } from "../playground/PlaygroundNav";
import { documentTitle, useDocumentTitle, useSiteHandle } from "./handle";
import { useWords } from "./locale";
import { SearchPalette, useSearchShortcut } from "./SearchPalette";
import { SidebarNav } from "./SidebarNav";
import { SiteHeader } from "./SiteHeader";
import { SkipLink } from "./SkipLink";
import { usePrintLight } from "./usePrintLight";
import * as s from "./shell.css";

const SKIP = { ko: "본문으로 건너뛰기", en: "Skip to content" } as const;
const MENU = { ko: "주요 메뉴", en: "Main menu" } as const;
const LOADING = { ko: "불러오는 중…", en: "Loading…" } as const;

const PageLoading = () => (
  <Box paddingX="xl" paddingY="xl">
    <Text variant="caption">{useWords(LOADING)}</Text>
  </Box>
);

export const SiteLayout = () => {
  const { title, chrome, sidebar, frame } = useSiteHandle();
  useDocumentTitle(title);
  usePrintLight();
  const skip = useWords(SKIP);
  const menuLabel = useWords(MENU);

  const [menuOpen, setMenuOpen] = useState(false);
  const state = { open: menuOpen, onOpenChange: setMenuOpen };
  const { pathname } = useLocation();
  const shown = useRef(pathname);
  const arrived = useRef(false);
  useEffect(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    arrived.current = true;
    setMenuOpen(false);
    announce(documentTitle(title));
  }, [pathname, title]);
  // Runs after the drawer's cleanup has handed focus back to its opener.
  useEffect(() => {
    if (!arrived.current || menuOpen) return;
    arrived.current = false;
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [pathname, menuOpen]);
  useEffect(() => {
    const query = window.matchMedia(s.narrow);
    const close = () => { if (!query.matches) setMenuOpen(false); };
    query.addEventListener("change", close);
    return () => query.removeEventListener("change", close);
  }, []);
  const [searchOpen, setSearchOpen] = useState(false);
  useSearchShortcut(chrome !== "none", searchOpen, setSearchOpen);

  const page = (
    <Suspense fallback={<PageLoading />}>
      <Outlet />
    </Suspense>
  );

  return (
    <>
      <SkipLink to="main">{skip}</SkipLink>
      {chrome === "none" ? page : (
        <div className={joinClass(s.frameScope, sidebar && s.wideFrame)}>
          <SiteHeader ruled={Boolean(sidebar)} menu={{ open: menuOpen, onToggle: () => setMenuOpen(!menuOpen), contents: Boolean(sidebar) }} onSearch={() => setSearchOpen(true)} />
          {sidebar ? null : <SidebarNav id="site" label={menuLabel} groups={[]} drawerOnly {...state} />}
          {sidebar ? (
            <div className={s.sidebarFrame}>
              {sidebar === "docs" ? <DocsNav {...state} /> : <PlaygroundNav {...state} />}
              <main id="main" tabIndex={-1} className={s.content}>{page}</main>
            </div>
          ) : (
            <main id="main" tabIndex={-1} className={frame === "full" ? undefined : s.frame}>{page}</main>
          )}
        </div>
      )}
      {chrome === "none" ? null : <SearchPalette open={searchOpen} onOpenChange={setSearchOpen} />}
      <ScrollRestoration />
    </>
  );
};
