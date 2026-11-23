import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const molecules = dirname(fileURLToPath(import.meta.url));
const stylesheets = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? stylesheets(join(dir, entry.name)) : entry.name.endsWith(".css.ts") ? [join(dir, entry.name)] : []));
const read = (path: string) => readFileSync(path, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

const RAW_COLOUR = [/#[0-9a-fA-F]{3,8}\b/, /\b(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix)\(/, /\b(?:red|green|blue|white|black|gray|grey|orange|purple|yellow)\b/];
const COLOUR_PROPERTY = /\b(?:color|backgroundColor|background|borderColor|outlineColor|fill|stroke|boxShadow)\s*:/;

describe("the Molecule stylesheets", () => {
  it("[molecules.layer.no-own-values] never reference tokens.color: faces, lines and ink come from the paint tier", () => {
    const files = stylesheets(molecules);
    expect(files.length).toBeGreaterThanOrEqual(1);
    for (const file of files) expect(read(file), relative(molecules, file)).not.toMatch(/tokens\.color\b/);
  });

  it("[molecules.layer.no-own-values] declare no colour property and write no raw colour shape", () => {
    for (const file of stylesheets(molecules)) {
      const code = read(file);
      expect(code, relative(molecules, file)).not.toMatch(COLOUR_PROPERTY);
      for (const shape of RAW_COLOUR) expect(code, `${relative(molecules, file)} ${shape}`).not.toMatch(shape);
    }
  });
});
