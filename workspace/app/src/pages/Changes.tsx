import { Link as RouterLink } from "react-router-dom";
import { DOCS } from "virtual:paper-docs";

import { Link, Panel, Stack, Table, Text, VisuallyHidden } from "@studio-baeks/paper-ui";

import { ChangeBadge } from "../site/ChangeBadge";
import { CHANGES, type ChangeEntry, type ChangeStatus } from "../site/changes";
import { useSiteLocale, useWords, type SiteLocale } from "../site/locale";
import { PageHeader } from "../site/PageHeader";
import { DOC_GROUPS, FOUNDATIONS, PLAYGROUND_NAV } from "../site/site-map";

const WORDS = {
  ko: {
    group: "Paper UI",
    title: "변경 사항",
    lead: "체크포인트 이후로 바뀐 쪽입니다. 새로 생긴 쪽은 NEW, 이미 있던 쪽에서 고친 곳이 있으면 MOD입니다.",
    checkpoint: "체크포인트",
    checkpointNote: (ref: string, commit: string) => `${ref} (${commit}) 이후의 작업 트리와 비교합니다.`,
    none: "체크포인트 이후로 표시할 쪽이 없습니다.",
    playground: "Playground",
    docs: "문서",
    status: "상태",
    page: "쪽",
    files: "파일",
    shared: "어느 한 쪽에 속하지 않는 파일",
    sharedNote: "여러 쪽이 함께 쓰거나, 어느 쪽에도 속하지 않는 파일입니다.",
    commits: "체크포인트 이후의 커밋",
    commit: "커밋",
    subject: "제목",
    nothing: "없음",
  },
  en: {
    group: "Paper UI",
    title: "Changes",
    lead: "The pages that changed since the checkpoint. A page that is new is marked NEW; a page that existed and was edited is marked MOD.",
    checkpoint: "Checkpoint",
    checkpointNote: (ref: string, commit: string) => `Compared with the working tree since ${ref} (${commit}).`,
    none: "No page has changed since the checkpoint.",
    playground: "Playground",
    docs: "Docs",
    status: "Status",
    page: "Page",
    files: "Files",
    shared: "Files that belong to no single page",
    sharedNote: "Files several pages share, or that no page owns.",
    commits: "Commits since the checkpoint",
    commit: "Commit",
    subject: "Subject",
    nothing: "None",
  },
} as const;

const NAMES = new Map(PLAYGROUND_NAV.flatMap((group) => group.sections.flatMap((section) => section.items)).map(({ slug, name }) => [slug, name]));

const labelOf = (route: string, locale: SiteLocale): string => {
  if (route === "/playground") return "Overview";
  if (route.startsWith("/playground/foundations/")) return FOUNDATIONS.find(({ id }) => route.endsWith(`/${id}`))?.label ?? route;
  if (route.startsWith("/playground/")) return NAMES.get(route.slice("/playground/".length)) ?? route;
  const doc = DOCS.find(({ slug }) => (slug ? `/docs/${slug}` : "/docs") === route);
  if (!doc) return route;
  const group = DOC_GROUPS.find(({ id }) => id === doc.group && id !== "");
  const title = locale === "en" ? (doc.titleEn ?? doc.title) : doc.title;
  return group ? `${locale === "en" ? group.label : group.ko} / ${title}` : title;
};

const ORDER: ChangeStatus[] = ["new", "mod"];

const rowsOf = (prefix: (route: string) => boolean) =>
  Object.entries(CHANGES.routes)
    .filter(([route]) => prefix(route))
    .sort(([, a], [, b]) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));

const Files = ({ files }: { files: string[] }) => (
  <Text variant="caption" ink="secondary" family="mono">{files.join(" · ")}</Text>
);

const RouteTable = ({ rows, title, label, words }: { rows: [string, ChangeEntry][]; title: string; label: (route: string) => string; words: { status: string; page: string; files: string } }) => (
  <Panel flush title={title}>
    <Table aria-label={title} inset="lg">
      <Table.Head>
        <Table.Row>
          <Table.Header width="xs"><VisuallyHidden>{words.status}</VisuallyHidden></Table.Header>
          <Table.Header>{words.page}</Table.Header>
          <Table.Header minWidth="md">{words.files}</Table.Header>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        {rows.map(([route, { status, files }]) => (
          <Table.Row key={route}>
            <Table.Cell><ChangeBadge status={status} /></Table.Cell>
            <Table.Cell><Link as={RouterLink} to={route}>{label(route)}</Link></Table.Cell>
            <Table.Cell><Files files={files} /></Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  </Panel>
);

export const Changes = () => {
  const w = useWords(WORDS);
  const { locale } = useSiteLocale();
  const label = (route: string) => labelOf(route, locale);
  const playground = rowsOf((route) => route.startsWith("/playground"));
  const docs = rowsOf((route) => route.startsWith("/docs"));
  const { checkpoint, shared, commits } = CHANGES;
  return (
    <Stack gap="xl" paddingY="xl">
      <PageHeader group={w.group} name={w.title} description={w.lead} />
      <Panel title={w.checkpoint}>
        <Stack gap="xs">
          <Text variant="body" family="mono">{`${checkpoint.ref} · ${checkpoint.commit}`}</Text>
          <Text variant="caption" ink="secondary">{w.checkpointNote(checkpoint.ref, checkpoint.commit)}</Text>
        </Stack>
      </Panel>
      {playground.length + docs.length === 0 ? <Text variant="body" ink="secondary" data-testid="changes-empty">{w.none}</Text> : null}
      {playground.length > 0 ? <RouteTable rows={playground} title={w.playground} label={label} words={w} /> : null}
      {docs.length > 0 ? <RouteTable rows={docs} title={w.docs} label={label} words={w} /> : null}
      <Panel flush title={w.shared}>
        <Stack gap="sm" paddingX="lg" paddingY="md">
          <Text variant="caption" ink="secondary">{w.sharedNote}</Text>
          {shared.length > 0 ? <Files files={shared} /> : <Text variant="caption" ink="secondary">{w.nothing}</Text>}
        </Stack>
      </Panel>
      <Panel flush title={w.commits}>
        {commits.length > 0 ? (
          <Table aria-label={w.commits} inset="lg">
            <Table.Head>
              <Table.Row>
                <Table.Header>{w.commit}</Table.Header>
                <Table.Header minWidth="md">{w.subject}</Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {commits.map(({ hash, subject }) => (
                <Table.Row key={hash}>
                  <Table.Cell><Text variant="caption" family="mono">{hash}</Text></Table.Cell>
                  <Table.Cell><Text variant="body">{subject}</Text></Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        ) : (
          <Stack paddingX="lg" paddingY="md"><Text variant="caption" ink="secondary">{w.nothing}</Text></Stack>
        )}
      </Panel>
    </Stack>
  );
};
