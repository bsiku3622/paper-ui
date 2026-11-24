import { useCallback, useEffect, useRef, useState } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";

import { Badge, Sidebar, VisuallyHidden } from "@studio-baeks/paper-ui";

import { ChangeBadge, useSpoken } from "./ChangeBadge";
import { isActive } from "./activeNav";
import { HAS_CHANGES, type ChangeStatus } from "./changes";
import { useSiteLocale, useWords } from "./locale";
import { CHANGES_NAV, SITE_NAV } from "./site-map";
import * as s from "./shell.css";

export const SIDEBAR_ID = "site-sidebar";
export type SidebarState = { open: boolean; onOpenChange: (open: boolean) => void };

export type SidebarLink = { label: string; to: string; status?: ChangeStatus };
export type SidebarBlock = { heading?: string; links: SidebarLink[] };
export type SidebarGroup = { id?: string; label?: string; blocks: SidebarBlock[] };

const here = (pathname: string) => (pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname);

const Row = ({ link: { label, to, status }, current }: { link: SidebarLink; current: boolean }) => (
  <Sidebar.Item as={RouterLink} to={to} current={current} aria-description={useSpoken(status)} badge={status ? <ChangeBadge status={status} silent /> : undefined}>{label}</Sidebar.Item>
);

const Block = ({ block, current }: { block: SidebarBlock; current: string }) => (
  <Sidebar.Group title={block.heading}>
    {block.links.map((link) => <Row key={link.to} link={link} current={link.to === current} />)}
  </Sidebar.Group>
);

const FOLDED_CHANGES = { ko: (count: number) => ` (바뀐 쪽 ${count}개)`, en: (count: number) => ` (${count} changed)` } as const;

const FoldedChanges = ({ count }: { count: number }) => {
  const spoken = useWords(FOLDED_CHANGES)(count);
  return (
    <>
      {" "}
      <Badge size="xs" variant="soft" accent="info" aria-hidden>{count}</Badge>
      <VisuallyHidden>{spoken}</VisuallyHidden>
    </>
  );
};

export const changedIn = (group: SidebarGroup) => group.blocks.reduce((sum, block) => sum + block.links.filter((link) => link.status).length, 0);

const keyOf = (group: SidebarGroup) => group.id ?? group.label;

const holds = (group: SidebarGroup, current: string) => group.blocks.some((block) => block.links.some((link) => link.to === current));

const FOLDED_KEY = "paper-site:sidebar-folded";
const readFolded = (list: string): string[] => {
  try {
    const all = JSON.parse(window.localStorage.getItem(FOLDED_KEY) ?? "{}") as Record<string, unknown>;
    return Array.isArray(all[list]) ? (all[list] as unknown[]).filter((name): name is string => typeof name === "string") : [];
  } catch {
    return [];
  }
};
const writeFolded = (list: string, folded: string[]) => {
  try {
    const all = JSON.parse(window.localStorage.getItem(FOLDED_KEY) ?? "{}") as Record<string, unknown>;
    window.localStorage.setItem(FOLDED_KEY, JSON.stringify({ ...all, [list]: folded }));
  } catch { /* Storage can be unavailable; folding still works for this visit. */ }
};

const useFolded = (list: string, groups: SidebarGroup[], current: string) => {
  const [folded, setFolded] = useState<string[]>(() => readFolded(list));
  const holder = groups.find((group) => keyOf(group) && holds(group, current));
  const owner = holder && keyOf(holder);
  // Reopen on navigation only; reading `folded` here would reopen the group the moment it is folded.
  useEffect(() => {
    if (!owner) return;
    setFolded((names) => {
      if (!names.includes(owner)) return names;
      const next = names.filter((name) => name !== owner);
      writeFolded(list, next);
      return next;
    });
  }, [list, owner, current]);
  const toggle = useCallback((name: string) => setFolded((names) => {
    const next = names.includes(name) ? names.filter((item) => item !== name) : [...names, name];
    writeFolded(list, next);
    return next;
  }), [list]);
  return [folded, toggle] as const;
};

const SITE_GROUP = { ko: "사이트", en: "Site" } as const;

const SiteLinks = ({ pathname, marked }: { pathname: string; marked: boolean }) => {
  const { locale } = useSiteLocale();
  const links = HAS_CHANGES ? [...SITE_NAV, CHANGES_NAV] : SITE_NAV;
  const active = links.find(({ to }) => isActive(pathname, to))?.to;
  return (
    <Sidebar.Group title={SITE_GROUP[locale]} className={s.phoneOnly}>
      {links.map(({ to, label }) => <Row key={to} link={{ label: label[locale], to }} current={marked && to === active} />)}
    </Sidebar.Group>
  );
};

export const SidebarNav = ({ id, label, groups, open, onOpenChange, drawerOnly = false }: { id: string; label: string; groups: SidebarGroup[]; open: boolean; onOpenChange: (open: boolean) => void; drawerOnly?: boolean }) => {
  const { pathname } = useLocation();
  const current = here(pathname);
  const [folded, toggle] = useFolded(id, groups, current);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const list = nav.current;
    const item = list?.querySelector('[aria-current="page"]');
    if (!list || !item) return;
    const frame = list.getBoundingClientRect();
    const { top, bottom } = item.getBoundingClientRect();
    if (top < frame.top || bottom > frame.bottom) list.scrollTop += top - frame.top - frame.height / 2;
  }, [current, open]);

  return (
    <Sidebar ref={nav} id={SIDEBAR_ID} label={label} offset={s.navHeight} collapseBelow="md" open={open} onOpenChange={onOpenChange} className={drawerOnly ? s.phoneOnly : undefined}>
      <SiteLinks pathname={pathname} marked={drawerOnly} />
      {groups.map((group, index) => {
        const blocks = group.blocks.map((block, at) => <Block key={block.heading ?? at} block={block} current={current} />);
        const name = group.label;
        const key = keyOf(group);
        const hidden = key && folded.includes(key) ? changedIn(group) : 0;
        return name && key ? (
          <Sidebar.Group key={key} collapsible title={hidden > 0 ? <>{name}<FoldedChanges count={hidden} /></> : name} open={!folded.includes(key)} onOpenChange={() => toggle(key)}>{blocks}</Sidebar.Group>
        ) : (
          <Sidebar.Group key={index}>{blocks}</Sidebar.Group>
        );
      })}
    </Sidebar>
  );
};
