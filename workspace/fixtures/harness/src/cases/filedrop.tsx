import { useState, type ReactNode } from "react";

import { Draggable, Droppable, FileDrop } from "@studio-baeks/paper-ui";

const ZONE = { display: "block", width: 220, minHeight: 56, margin: 8, padding: 8 };

type ZoneProps = { id: string; accept?: string; multiple?: boolean; disabled?: boolean; reports?: boolean; children?: ReactNode };

const Zone = ({ id, accept, multiple, disabled, reports, children }: ZoneProps) => {
  const [taken, setTaken] = useState<string[]>([]);
  const [rejected, setRejected] = useState<string[]>([]);
  const [times, setTimes] = useState(0);
  const [real, setReal] = useState("");
  const names = (files: File[]) => files.map((file) => file.name).join(",");
  return (
    <FileDrop aria-label={id} data-testid={id} data-taken={taken.join(",")} data-rejected={rejected.join(",")} data-times={times} data-real={real} style={ZONE}
      accept={accept} multiple={multiple} disabled={disabled}
      onFiles={(files) => { setTaken(names(files).split(",")); setTimes((count) => count + 1); setReal(`${Array.isArray(files) && files.every((file) => file instanceof File)}:${files.map((file) => file.size).join(",")}`); }}
      onReject={reports ? (files) => setRejected(names(files).split(",")) : undefined}>
      {({ isDropTarget }) => <>{id}: {isDropTarget ? "over" : "idle"}{children}</>}
    </FileDrop>
  );
};

const Nest = ({ id, children }: { id: string; children?: ReactNode }) => (
  <Droppable aria-label={id} data-testid={id} style={ZONE} getDropOperation={() => "copy"}>
    {({ isDropTarget }) => <>{id}: {isDropTarget ? "over" : "idle"}{children}</>}
  </Droppable>
);

const HANDLE = { display: "block", width: 40, height: 40 };

export const FileDropCase = () => (
  <>
    <Draggable mode="transfer" activation="handle" aria-label="text" getItems={() => [{ "text/plain": "text" }]}>
      <Draggable.Handle aria-label="send text" data-testid="send" style={HANDLE} />
    </Draggable>
    <Zone id="images" accept="image/*" multiple />
    <Zone id="one" accept="image/png,image/jpeg" />
    <Zone id="reports" accept="image/*" multiple reports />
    <Zone id="extension" accept=".json,.gcode" />
    <Zone id="any" multiple />
    <Zone id="off" disabled />
    <Zone id="outer" accept=".json">
      <Zone id="inner" accept="image/*" />
    </Zone>
    <Nest id="shell">
      <Nest id="core" />
    </Nest>
  </>
);
