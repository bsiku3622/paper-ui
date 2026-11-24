import { useEffect, useState } from "react";

import { Panel, Stack, Table, Text } from "@studio-baeks/paper-ui";

import { pick as inLocale, useSiteLocale, useWords } from "../site/locale";
import { keysOf, walkPreview, type A11yRow } from "./a11y";
import type { Entry, State } from "./registry";
import * as r from "./reference.css";

export const PREVIEW_ROOT = '[data-testid="preview-stage"]';

const A11Y_WORDS = {
  ko: {
    title: "키보드와 역할",
    note: "미리보기가 지금 보조기기와 키보드에 내놓는 것입니다. 이름은 근사치(aria-labelledby · aria-label · label · 글자 순)이고, Tab 번호는 tabindex 양수를 먼저 센 뒤 문서 순서를 따릅니다. 미리보기 밖 층(열린 Dialog · Select 목록)과 그림으로만 그린 것은 적지 않습니다.",
    roles: "역할",
    role: "역할",
    name: "이름(근사치)",
    aria: "aria 속성",
    tab: "Tab 멈춤",
    keys: "키",
    key: "키",
    action: "동작",
    empty: "미리보기에는 보조기기나 키보드가 닿는 요소가 없습니다.",
    noKeys: "이 미리보기의 역할 가운데 따로 키를 받는 것이 없습니다.",
    none: "없음",
    stop: (order: number) => `${order}번째`,
  },
  en: {
    title: "Keyboard & roles",
    note: "What the preview exposes to assistive technology and the keyboard right now. Names are approximate (aria-labelledby, aria-label, label, then text), and Tab numbers count positive tabindex first and then follow document order; layers drawn outside the preview (an open Dialog or Select list) and pictures are not listed.",
    roles: "Roles",
    role: "Role",
    name: "Name (approximate)",
    aria: "aria attributes",
    tab: "Tab stop",
    keys: "Keys",
    key: "Key",
    action: "Action",
    empty: "Nothing in the preview is reachable by assistive technology or the keyboard.",
    noKeys: "None of the roles in this preview answers to keys of its own.",
    none: "none",
    stop: (order: number) => `#${order}`,
  },
} as const;

const usePreviewRows = (open: boolean, state: State): A11yRow[] => {
  const [rows, setRows] = useState<A11yRow[]>([]);
  useEffect(() => {
    const root = open ? document.querySelector(PREVIEW_ROOT) : null;
    if (!root) return;
    const read = () => setRows((current) => {
      const next = walkPreview(root);
      return JSON.stringify(next) === JSON.stringify(current) ? current : next;
    });
    read();
    let frame = 0;
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(read);
    });
    observer.observe(root, { subtree: true, childList: true, attributes: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [open, state]);
  return rows;
};

export const A11yPanel = ({ entry, state }: { entry: Entry; state: State }) => {
  const { locale } = useSiteLocale();
  const w = useWords(A11Y_WORDS);
  const [open, setOpen] = useState(false);
  const rows = usePreviewRows(open, state);
  const keys = keysOf(rows, entry.keys);
  return (
    <Panel collapsible open={open} onOpenChange={setOpen} title={w.title} titleAs="h2" flush shadow data-testid="a11y-panel">
      <Stack gap="lg" className={r.panelBody}>
        <Text variant="caption" ink="secondary" className={r.note}>{w.note}</Text>
        {rows.length === 0 ? (
          <Text variant="caption" ink="secondary" className={r.note}>{w.empty}</Text>
        ) : (
          <Stack gap="sm">
            <Text variant="label" className={r.note}>{w.roles}</Text>
            <div className={r.scroll}><Table aria-label={w.roles} inset="lg" data-testid="a11y-roles">
              <Table.Head>
                <Table.Row>
                  <Table.Header>{w.role}</Table.Header>
                  <Table.Header minWidth="md">{w.name}</Table.Header>
                  <Table.Header minWidth="md">{w.aria}</Table.Header>
                  <Table.Header>{w.tab}</Table.Header>
                </Table.Row>
              </Table.Head>
              <Table.Body>
                {rows.map((row, index) => (
                  <Table.Row key={index}>
                    <Table.Cell><Text as="code" className={r.word} variant="caption" family="mono" ink="primary">{row.role || "—"}</Text></Table.Cell>
                    <Table.Cell><Text variant="caption" ink="secondary">{row.name || "—"}</Text></Table.Cell>
                    <Table.Cell>{row.aria.length > 0 ? <Stack gap="xs">{row.aria.map((attribute) => <Text key={attribute} className={r.word} variant="caption" family="mono" ink="secondary">{attribute}</Text>)}</Stack> : <Text variant="caption" ink="secondary">—</Text>}</Table.Cell>
                    <Table.Cell><Text className={r.word} variant="caption" family="mono" ink="secondary">{row.tab === null ? w.none : w.stop(row.tab)}</Text></Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table></div>
          </Stack>
        )}
        {rows.length === 0 ? null : keys.length === 0 ? (
          <Text variant="caption" ink="secondary" className={r.note}>{w.noKeys}</Text>
        ) : (
          <Stack gap="sm">
            <Text variant="label" className={r.note}>{w.keys}</Text>
            <div className={r.scroll}><Table aria-label={w.keys} inset="lg" data-testid="a11y-keys">
              <Table.Head>
                <Table.Row>
                  <Table.Header>{w.role}</Table.Header>
                  <Table.Header>{w.key}</Table.Header>
                  <Table.Header minWidth="md">{w.action}</Table.Header>
                </Table.Row>
              </Table.Head>
              <Table.Body>
                {keys.map((line, index) => (
                  <Table.Row key={index}>
                    <Table.Cell><Text as="code" className={r.word} variant="caption" family="mono" ink="primary">{line.role}</Text></Table.Cell>
                    <Table.Cell><Text className={r.word} variant="caption" family="mono" ink="secondary">{line.key}</Text></Table.Cell>
                    <Table.Cell><Text variant="caption" ink="secondary">{inLocale(line.action, locale)}</Text></Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table></div>
          </Stack>
        )}
      </Stack>
    </Panel>
  );
};
