import { Scroll } from "@studio-baeks/paper-ui";

const WIDE = "A long line that is wider than the box it sits in, so the box has to scroll sideways. ".repeat(3);

export function ScrollCase() {
  return (
    <div style={{ width: 360, padding: 16, display: "grid", gap: 16 }}>
      <Scroll label="Wide line" data-testid="wide" style={{ whiteSpace: "nowrap" }}>{WIDE}</Scroll>
      <Scroll label="Short line" data-testid="short" style={{ whiteSpace: "nowrap" }}>Fits</Scroll>
      <Scroll label="Tall list" data-testid="tall" style={{ maxBlockSize: 80 }}>
        {Array.from({ length: 12 }, (_, index) => <p key={index} style={{ margin: 0 }}>Row {index + 1}</p>)}
      </Scroll>
      <Scroll as="section" label="Hooked" data-testid="hooked" id="hooked" aria-describedby="note" style={{ whiteSpace: "nowrap" }}>{WIDE}</Scroll>
      <p id="note" style={{ margin: 0 }}>Described by a note</p>
    </div>
  );
}
