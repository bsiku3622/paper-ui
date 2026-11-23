import { PaperProvider } from "@studio-baeks/paper-ui";
import type { ReactElement } from "react";

declare global {
  interface ImportMeta {
    glob<Module>(pattern: string, options: { eager: true }): Record<string, Module>;
  }
}

export type MoleculeCase = { name: string; Sample: () => ReactElement; Case: () => ReactElement };

const modules = import.meta.glob<{ default: MoleculeCase }>("./molecules/*.tsx", { eager: true });

export const MOLECULE_CASES: Record<string, MoleculeCase> = Object.fromEntries(
  Object.entries(modules).map(([path, module]) => [path.replace(/^.*\/(.+)\.tsx$/, "$1"), module.default]),
);

export const MoleculesCase = () => {
  const part = new URLSearchParams(window.location.search).get("part");
  const shown = part === null ? Object.values(MOLECULE_CASES) : [MOLECULE_CASES[part]];
  if (shown.some((entry) => entry === undefined)) throw new Error(`Unknown molecule part "${part}"; use ?part=${Object.keys(MOLECULE_CASES).join("|")}.`);
  return (
    <PaperProvider>
      {shown.map((entry) => entry && <entry.Case key={entry.name} />)}
    </PaperProvider>
  );
};
