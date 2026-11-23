import { Link as RouterLink, useLocation } from "react-router-dom";

import { Box, IconButton, Inline, Link, Surface, Text } from "@studio-baeks/paper-ui";

import { MenuIcon, SearchIcon } from "../compositions/icons";
import { LocaleToggle } from "../compositions/LocaleToggle";
import { ThemeToggle } from "../compositions/ThemeToggle";
import { useSiteLocale } from "./locale";
import { Logo } from "./Logo";
import { SIDEBAR_ID } from "./SidebarNav";
import { HAS_CHANGES } from "./changes";
import { CHANGES_NAV, SITE_NAV } from "./site-map";
import * as s from "./shell.css";

const isActive = (pathname: string, to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

const WORDS = {
  ko: { home: "Paper UI 홈", nav: "주요 메뉴", open: "목차 열기", close: "목차 닫기", search: "검색" },
  en: { home: "Paper UI home", nav: "Main menu", open: "Open contents", close: "Close contents", search: "Search" },
} as const;

export const SiteHeader = ({ ruled = false, menu, onSearch }: { ruled?: boolean; menu?: { open: boolean; onToggle: () => void }; onSearch?: () => void }) => {
  const { pathname } = useLocation();
  const { locale } = useSiteLocale();
  const words = WORDS[locale];
  const active = SITE_NAV.find((entry) => isActive(pathname, entry.to))?.to;
  return (
    <Surface as="header" fill="canvas" border={ruled ? "bottom" : undefined} elevation="sticky" top="none" className={s.header}>
      <Box className={s.headerInner}>
        <Inline gap="md" className={s.brand}>
          {menu ? (
            <IconButton variant="ghost" shape="rounded" className={s.menuButton} aria-label={menu.open ? words.close : words.open} aria-expanded={menu.open} aria-controls={SIDEBAR_ID} onClick={menu.onToggle}><MenuIcon /></IconButton>
          ) : null}
          <Link as={RouterLink} to="/" underline="hover" className={s.navLink.plain} aria-label={words.home}>
            <Logo height={24} />
          </Link>
          <Text as="span" variant="label" strong={false} ink="tertiary" numeric>{`v${__PAPER_UI_VERSION__}`}</Text>
        </Inline>
        <Inline as="nav" aria-label={words.nav} gap="xl" className={s.headerNav}>
          {SITE_NAV.map(({ to, label }) => (
            <Link as={RouterLink} key={to} to={to} underline="hover" className={s.navLink.bar} aria-current={active === to ? "page" : undefined}>{label[locale]}</Link>
          ))}
        </Inline>
        <Inline gap="xs" align="center" className={s.headerActions}>
          {onSearch ? (
            <IconButton variant="ghost" shape="rounded" className={s.headerSearch} aria-label={words.search} aria-keyshortcuts="Control+K Meta+K" title={`${words.search} (Ctrl/⌘ K)`} onClick={onSearch} data-testid="search-button"><SearchIcon /></IconButton>
          ) : null}
          <Inline gap="xs" align="center" className={s.headerTools}>
            {HAS_CHANGES ? (
              <Link as={RouterLink} to={CHANGES_NAV.to} underline="hover" className={s.navLink.bar} aria-current={pathname === CHANGES_NAV.to ? "page" : undefined}>{CHANGES_NAV.label[locale]}</Link>
            ) : null}
            <LocaleToggle />
            <ThemeToggle />
          </Inline>
        </Inline>
      </Box>
    </Surface>
  );
};
