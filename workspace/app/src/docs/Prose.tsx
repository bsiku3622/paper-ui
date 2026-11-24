import { isValidElement, useMemo, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import { Link as RouterLink } from "react-router-dom";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";

import { Button, Link, VisuallyHidden } from "@studio-baeks/paper-ui";

import { ScrollRegion } from "../site/ScrollRegion";
import { useCopy } from "../site/useCopy";
import { docPath, resolveDocHref } from "./links";
import * as s from "./prose.css";

type Node = { type: string; value?: string; children?: Node[] };
const isComment = ({ type, value }: Node) => type === "html" && /^<!--[\s\S]*-->$/.test(value?.trim() ?? "");
const dropComments = (node: Node): void => {
  if (!node.children) return;
  node.children = node.children.filter((child) => !isComment(child));
  node.children.forEach(dropComments);
};
const remarkDropComments = () => dropComments;

const remarkPlugins = [remarkGfm, remarkDropComments];
const rehypePlugins = [rehypeSlug];

const SCROLL_LABEL = {
  ko: { code: "코드 (가로로 스크롤)", table: "표 (가로로 스크롤)" },
  en: { code: "Code (scrolls sideways)", table: "Table (scrolls sideways)" },
} as const;

const COPY_LABEL = {
  ko: { copy: "복사", copied: "복사됨", copyCode: "코드 복사" },
  en: { copy: "Copy", copied: "Copied", copyCode: "Copy code" },
} as const;

const ANCHOR_LABEL = { ko: (title: string) => `${title} 제목으로 가는 링크`, en: (title: string) => `Link to ${title}` } as const;

const textOf = (node: ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? textOf(node.props.children) : "";
};

const CopyCode = ({ text, lang }: { text: string; lang: "ko" | "en" }) => {
  const [copied, copy] = useCopy(text);
  const words = COPY_LABEL[lang];
  return (
    <>
      <Button className={s.copy} variant="soft" size="xs" shape="rounded" aria-label={words.copyCode} onClick={copy}>{copied ? words.copied : words.copy}</Button>
      <VisuallyHidden role="status">{copied ? words.copied : ""}</VisuallyHidden>
    </>
  );
};

const Anchor = ({ id, title, lang }: { id?: string; title: string; lang: "ko" | "en" }) =>
  id ? <Link className={s.anchor} href={`#${id}`} aria-label={ANCHOR_LABEL[lang](title)} data-testid="prose-anchor">#</Link> : null;

const componentsFor = (file: string, lang: "ko" | "en"): Components => ({
  a: ({ href = "", children }) => {
    const target = resolveDocHref(file, href);
    switch (target.kind) {
      case "anchor":
        return <Link href={`#${target.hash}`}>{children}</Link>;
      case "doc":
        return <Link as={RouterLink} to={docPath(target.slug, target.hash)}>{children}</Link>;
      case "app":
        return <Link as={RouterLink} to={target.path}>{children}</Link>;
      case "external":
        return <Link href={target.href} target="_blank" rel="noreferrer">{children}</Link>;
    }
  },
  h2: ({ id, children }) => <h2 id={id}>{children}<Anchor id={id} title={textOf(children)} lang={lang} /></h2>,
  h3: ({ id, children }) => <h3 id={id}>{children}<Anchor id={id} title={textOf(children)} lang={lang} /></h3>,
  pre: ({ children }) => (
    <div className={s.codeBlock} data-testid="prose-code">
      <ScrollRegion as="pre" label={SCROLL_LABEL[lang].code}>{children}</ScrollRegion>
      <CopyCode text={textOf(children).replace(/\n$/, "")} lang={lang} />
    </div>
  ),
  table: ({ children }) => <ScrollRegion className={s.tableScroll} data-testid="prose-table" label={SCROLL_LABEL[lang].table}><table>{children}</table></ScrollRegion>,
});

export const Prose = ({ file, lang, children }: { file: string; lang?: string; children: string }) => {
  const components = useMemo(() => componentsFor(file, lang === "en" ? "en" : "ko"), [file, lang]);
  return (
    <div className={s.prose} data-testid="prose" lang={lang}>
      <ReactMarkdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
};
