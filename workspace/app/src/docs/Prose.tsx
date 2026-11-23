import { useEffect, useMemo, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import { Link as RouterLink } from "react-router-dom";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";

import { Link } from "@studio-baeks/paper-ui";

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

const Scroller = ({ kind, lang, className, testId, children, ...rest }: { kind: "code" | "table"; lang: "ko" | "en"; testId?: string; children: ReactNode } & HTMLAttributes<HTMLElement>) => {
  const box = useRef<HTMLDivElement & HTMLPreElement>(null);
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const measure = () => setOverflows(element.scrollWidth > element.clientWidth);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, []);
  const label = overflows ? { tabIndex: 0, role: "region", "aria-label": SCROLL_LABEL[lang][kind] } : {};
  return kind === "code"
    ? <pre ref={box} className={className} {...rest} {...label}>{children}</pre>
    : <div ref={box} className={className} data-testid={testId} {...label}>{children}</div>;
};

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
  pre: ({ children }) => <Scroller kind="code" lang={lang}>{children}</Scroller>,
  table: ({ children }) => <Scroller kind="table" lang={lang} className={s.tableScroll} testId="prose-table"><table>{children}</table></Scroller>,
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
