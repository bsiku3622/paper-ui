import data from "./changes.json";

export type ChangeStatus = "new" | "mod";
export type ChangeEntry = { status: ChangeStatus; files: string[] };
export type ChangesData = {
  checkpoint: { ref: string; commit: string };
  routes: Record<string, ChangeEntry>;
  shared: string[];
  commits: { hash: string; subject: string }[];
};

export const CHANGES = data as ChangesData;

export const HAS_CHANGES = Object.keys(CHANGES.routes).length > 0 || CHANGES.shared.length > 0 || CHANGES.commits.length > 0;

export const changeStatus = (path: string, changes: ChangesData = CHANGES): ChangeStatus | undefined => changes.routes[path.length > 1 ? path.replace(/\/$/, "") : path]?.status;
