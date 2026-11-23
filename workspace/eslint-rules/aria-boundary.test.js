import assert from "node:assert/strict";
import { test } from "node:test";
import { ESLint } from "eslint";

const eslint = new ESLint();
const second = new ESLint({ overrideConfigFile: "eslint.paper.config.js" });
const restricted = async (code, filePath, linter = eslint) =>
  (await linter.lintText(code, { filePath }))[0].messages.some((message) => message.severity === 2 && message.ruleId === "paper/source-isolation" && message.messageId === "aria");

const imports = [
  'import { usePress } from "@react-aria/interactions";',
  'import { mergeProps } from "@react-aria/utils";',
  'import { useOverlayTriggerState } from "@react-stately/overlays";',
  'import type { PressEvent } from "@react-types/shared";',
  'import { usePress } from "react-aria/usePress";',
  'export { usePress } from "@react-aria/interactions";',
  'export * from "react-aria-components";',
  'export const load = () => import("react-aria-components");',
  'export type Press = import("@react-aria/interactions").PressEvent;',
];

const OUTSIDE = [
  "packages/paper-ui/src/primitives/press/probe.ts",
  "packages/paper-ui/src/atoms/probe.tsx",
  "packages/paper-ui/src/internal/probe.ts",
  "packages/paper-ui/src/theme/probe.ts",
  "app/src/probe.tsx",
  "demos/src/probe.tsx",
  "tests/probe.ts",
  "fixtures/harness/src/probe.tsx",
  "scripts/probe.mjs",
];

test("[primitives.aria.boundary] React Aria is imported only inside src/internal/aria", async () => {
  for (const code of imports) {
    const ts = code.includes("export type") || code.includes("import type");
    assert.equal(await restricted(code, "packages/paper-ui/src/internal/aria/probe.ts"), false, `inside: ${code}`);
    for (const path of OUTSIDE) {
      if (ts && path.endsWith(".mjs")) continue;
      assert.equal(await restricted(code, path), true, `${path}: ${code}`);
    }
  }
});

test("[primitives.aria.boundary] the boundary leaves the other imports of those folders alone", async () => {
  assert.equal(await restricted('import { useState } from "react";', "packages/paper-ui/src/primitives/press/probe.ts"), false);
  assert.equal(await restricted('import { joinClass } from "../../internal/joinClass";', "packages/paper-ui/src/primitives/press/probe.ts"), false);
  assert.equal(await restricted('export const load = () => import("react-dom");', "app/src/probe.ts"), false);
  assert.equal(await restricted('export const load = () => import(name);', "app/src/probe.ts"), false);
  assert.equal(await restricted('export type A = import("react").ReactNode;', "app/src/probe.ts"), false);
});

test("[primitives.aria.boundary] a disable comment does not open the boundary, in either lint pass", async () => {
  const code = '// eslint-disable-next-line no-restricted-imports -- need it\nimport { usePress } from "@react-aria/interactions";';
  assert.equal(await restricted(code, "app/src/probe.ts"), true);
  assert.equal(await restricted(code, "app/src/probe.ts", second), true);
  const config = '/* eslint paper/source-isolation: "off" */\nimport { usePress } from "@react-aria/interactions";';
  assert.equal(await restricted(config, "packages/paper-ui/src/atoms/probe.ts", second), true);
});
