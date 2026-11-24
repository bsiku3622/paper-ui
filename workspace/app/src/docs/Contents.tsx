import GithubSlugger from "github-slugger";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

import { Inline, Link, Stack, Text } from "@studio-baeks/paper-ui";

import { useWords } from "../site/locale";

type Node = { type: string; value?: string; depth?: number; children?: Node[] };
export type DocHeading = { id: string; text: string };

export const MIN_HEADINGS = 4;

const textOf = (node: Node): string => node.value ?? node.children?.map(textOf).join("") ?? "";

export const headingsOf = (markdown: string): DocHeading[] => {
  const slugger = new GithubSlugger();
  const found: DocHeading[] = [];
  const visit = (node: Node) => {
    if (node.type === "heading") {
      const text = textOf(node);
      const id = slugger.slug(text);
      if (node.depth === 2) found.push({ id, text });
      return;
    }
    node.children?.forEach(visit);
  };
  visit(unified().use(remarkParse).use(remarkGfm).parse(markdown) as unknown as Node);
  return found;
};

const WORDS = { ko: { label: "이 페이지의 목차", title: "이 페이지" }, en: { label: "Contents of this page", title: "On this page" } } as const;

export const Contents = ({ children }: { children: string }) => {
  const words = useWords(WORDS);
  const headings = headingsOf(children);
  if (headings.length < MIN_HEADINGS) return null;
  return (
    <Stack as="nav" aria-label={words.label} gap="xs" data-testid="docs-contents">
      <Text variant="caption" ink="secondary">{words.title}</Text>
      <Inline as="ul" gap="lg" wrap>
        {headings.map(({ id, text }) => (
          <li key={id}><Text variant="caption"><Link href={`#${id}`}>{text}</Link></Text></li>
        ))}
      </Inline>
    </Stack>
  );
};
