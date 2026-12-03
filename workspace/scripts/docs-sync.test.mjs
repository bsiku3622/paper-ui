import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const stylesheets = (html) =>
  [...html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*>/g)].map(([tag]) => tag.match(/\bhref="([^"]+)"/)?.[1]);

const fontStylesheets = () => {
  const body = read("../packages/paper-ui/src/tokens/typography.ts").match(/export const FONT_STYLESHEETS = \{([\s\S]*?)\}/)?.[1];
  assert.ok(body, "typography.ts declares FONT_STYLESHEETS");
  return [...body.matchAll(/\b(sans|mono):\s*"([^"]+)"/g)].map(([, , url]) => url);
};

test("[install.fonts.snippet-matches-app] the app and install.md load exactly the font stylesheets FONT_STYLESHEETS names", () => {
  const expected = fontStylesheets();
  assert.equal(expected.length, 2, "FONT_STYLESHEETS names a sans and a mono stylesheet");

  const fonts = read("../../docs/get-started/install.md").split(/^## 폰트$/m)[1]?.split(/^## /m)[0] ?? "";
  const snippet = fonts.match(/```html\n([\s\S]*?)```/)?.[1];
  assert.ok(snippet, "install.md 폰트 has an html code block");
  assert.deepEqual(stylesheets(snippet), expected);
  assert.deepEqual(stylesheets(read("../app/index.html")), expected);
  assert.deepEqual(stylesheets(read("../demos/index.html")), expected);

  const english = read("../../docs/en/get-started/install.md").split(/^## Fonts$/m)[1]?.split(/^## /m)[0] ?? "";
  const englishSnippet = english.match(/```html\n([\s\S]*?)```/)?.[1];
  assert.ok(englishSnippet, "docs/en install.md Fonts has an html code block");
  assert.deepEqual(stylesheets(englishSnippet), expected);
  assert.deepEqual(stylesheets(read("../packages/paper-ui/README.md").match(/```html\n([\s\S]*?)```/)?.[1] ?? ""), expected);
});

test("[guardrails.verify.order] runs lint, typecheck, unit tests, build, the tarball smoke and e2e in the order the docs name, before publishing and in CI, where every e2e project runs once on the browser its job installs, and a package build lints and type-checks first", () => {
  const { scripts } = JSON.parse(read("../package.json"));
  assert.equal(scripts.verify, "pnpm check && pnpm build && pnpm smoke:dist && pnpm test:e2e");
  assert.equal(scripts.check, "pnpm lint && pnpm typecheck && pnpm test");
  const sentence = read("../../docs/foundations/README.md").split("\n").find((line) => line.startsWith("이 검사는 사람이 기억해서 돌리지 않습니다."));
  assert.ok(sentence, "the README states the order");
  assert.match(sentence, /lint · typecheck · 단위 테스트 · build · smoke:dist · e2e/);
  const paper = JSON.parse(read("../packages/paper-ui/package.json")).scripts;
  assert.match(paper.prepublishOnly, /pnpm -w run verify/);
  const build = paper.build;
  for (const [earlier, later] of [["eslint", "vite build"], ["tsc --noEmit", "vite build"]]) assert.ok(build.indexOf(earlier) >= 0 && build.indexOf(earlier) < build.indexOf(later), `${earlier} before ${later}`);
  const [checkJob, e2eJob = ""] = read("../../.github/workflows/ci.yml").split(/^ {2}e2e:$/m);
  const steps = ["run: pnpm check", "run: pnpm build", "run: pnpm smoke:dist"].map((step) => checkJob.indexOf(step));
  assert.ok(steps.every((at, index) => at > 0 && (index === 0 || at > steps[index - 1])), "the check job runs check, build and smoke:dist in that order");
  assert.match(e2eJob, /^ {4}needs: check$/m);
  assert.match(e2eJob, /run: pnpm exec playwright install --with-deps \$\{\{ matrix\.engine \}\}$/m);
  assert.match(e2eJob, /run: pnpm test:e2e --project="\$\{\{ matrix\.projects \}\}" --shard=\$\{\{ matrix\.shard \}\}$/m);
  const jobs = [...e2eJob.matchAll(/engine: (\w+), projects: "([^"]+)", shard: (\d+)\/(\d+) \}/g)].map(([, engine, projects, index, total]) => ({ engine, projects, index: Number(index), total: Number(total) }));
  const projects = [...(read("../playwright.config.ts").split(/^ {2}projects: \[$/m)[1] ?? "").split(/^ {2}\],$/m)[0].matchAll(/name: "([^"]+)"/g)].map(([, name]) => name);
  assert.ok(projects.length > 0, "playwright.config.ts names its projects");
  for (const project of projects) {
    const runs = jobs.filter((job) => new RegExp(`^${job.projects.replaceAll("*", ".*")}$`).test(project));
    assert.ok(runs.length > 0, `a CI e2e job runs the ${project} project`);
    assert.deepEqual(runs.map((run) => run.index), Array.from({ length: runs[0].total }, (_, index) => index + 1), `CI runs every shard of ${project} once`);
    assert.ok(runs.every((run) => project.startsWith(run.engine) && run.total === runs[0].total), `${project} runs where its browser is installed`);
  }
});

test("Vercel installs the pnpm version package.json pins in packageManager", () => {
  const pinned = JSON.parse(read("../package.json")).packageManager.match(/^pnpm@(.+)$/)?.[1];
  assert.ok(pinned, "package.json packageManager names pnpm");
  const install = JSON.parse(read("../../vercel.json")).installCommand;
  assert.ok(install.includes(`npm install -g pnpm@${pinned} `), `vercel.json installCommand installs pnpm@${pinned}`);
});

test("the English foundations tables carry the same numbers as the generated Korean ones (digits only, row by row)", () => {
  const numbers = (path) =>
    read(path).split("\n").filter((line) => line.startsWith("|")).map((line) => line.replace(/\d+분의\s*\d+|\d+줄/g, "").match(/\d+(?:\.\d+)?/g) ?? []);
  for (const page of ["color", "layout", "motion", "shape", "typography"]) {
    const korean = numbers(`../../docs/foundations/${page}.md`);
    const english = numbers(`../../docs/en/foundations/${page}.md`);
    assert.equal(english.length, korean.length, `${page}.md has the same number of table rows in both languages`);
    korean.forEach((row, index) => assert.deepEqual(english[index], row, `${page}.md table row ${index + 1}`));
  }
});

test("the English primitives README states the same total as the Korean one", () => {
  const korean = read("../../docs/primitives/README.md").match(/합계 (\d+)개/)?.[1];
  const english = read("../../docs/en/primitives/README.md").match(/The total is (\d+)\./)?.[1];
  assert.ok(korean, "the Korean README states a total");
  assert.equal(english, korean);
});
