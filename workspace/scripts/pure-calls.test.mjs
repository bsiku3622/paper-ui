import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";

import { pureCallStarts } from "./pure-calls.mjs";

const { parseAst } = createRequire(new URL("../packages/paper-ui/package.json", import.meta.url))("rollup/parseAst");

const marked = (code) => pureCallStarts(parseAst(code, { jsx: true })).map((at) => code.slice(at).match(/^[\w.]+/)[0]);

test("pure calls: a load-time allowlisted call is marked, nested ones too", () => {
  assert.deepEqual(marked("export const A = Object.assign(Root, { Item: registerPart(Item) });"), ["Object.assign", "registerPart"]);
});

test("pure calls: a call inside a function body is left alone", () => {
  assert.deepEqual(marked("const A = forwardRef(function A() { return memo(B); });\nconst C = () => createContext(1);"), ["forwardRef"]);
});

test("pure calls: a call outside the allowlist or outside a declaration is not marked", () => {
  assert.deepEqual(marked("const A = other(memo(B));\nregisterAtom(C);\nexport default memo(D);"), ["memo"]);
});

test("pure calls: Object.assign on anything but a local identifier is not marked", () => {
  assert.deepEqual(marked("const A = Object.assign({}, x);\nconst B = Object.assign(shared.y, x);"), []);
});
