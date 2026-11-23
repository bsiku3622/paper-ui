import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { PortalHost } from "../../internal/aria/portal";
import { directionOf } from "../../internal/direction";
import { usePortalScope } from "../../theme/scope";
import { useSourceCarry } from "../../theme/source-carry";
import { portalRoot } from "./Portal.css";

export type PortalProps = {
  container?: Element;
  opener?: () => Element | null | undefined;
  topLayer?: boolean;
  children: ReactNode;
};

const PortalDepthContext = createContext(0);

type Layer = { root: HTMLElement | null; topLayer: boolean; parent: Layer | undefined };
const LayerContext = createContext<Layer | undefined>(undefined);
const layers: Layer[] = [];
const TOP_LAYER = "data-react-aria-top-layer";
const useIsomorphicLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

const descends = (layer: Layer, ancestor: Layer) => {
  for (let up = layer.parent; up; up = up.parent) if (up === ancestor) return true;
  return false;
};

// React Aria keeps a top-layer root out of the inert and aria-hidden it puts on the page behind a modal, so only the newest one carries the mark and a modal opened later still hides the rest.
const markTopLayer = () => {
  layers.forEach((layer, index) => {
    if (!layer.topLayer || !layer.root) return;
    if (index === layers.length - 1) layer.root.setAttribute(TOP_LAYER, "");
    else layer.root.removeAttribute(TOP_LAYER);
  });
};

export const usePortalDepth = (): number => useContext(PortalDepthContext);

// Written only where it differs: a root with no dir keeps following the page.
const useOpenerDirection = (opener: PortalProps["opener"], container: Element | undefined) => {
  const [dir] = useState(() => {
    if (typeof document === "undefined") return undefined;
    const from = opener?.() ?? document.activeElement;
    if (!from?.isConnected) return undefined;
    const own = directionOf(from);
    return own === directionOf(container ?? document.body) ? undefined : own;
  });
  return dir;
};

export function Portal({ container, opener, topLayer = false, children }: PortalProps) {
  const scope = usePortalScope();
  const carry = useSourceCarry(opener, container);
  const dir = useOpenerDirection(opener, container);
  const depth = usePortalDepth();
  const parent = useContext(LayerContext);
  const rootRef = useRef<HTMLDivElement>(null);
  const [layer] = useState<Layer>(() => ({ root: null, topLayer, parent }));
  layer.topLayer = topLayer;
  useIsomorphicLayoutEffect(() => {
    layer.root = rootRef.current;
    // A child registers before its parent in one commit, and the parent stands below it.
    const above = layers.findIndex((other) => descends(other, layer));
    if (above === -1) layers.push(layer);
    else layers.splice(above, 0, layer);
    markTopLayer();
    return () => {
      layers.splice(layers.indexOf(layer), 1);
      markTopLayer();
    };
  }, [layer]);
  return (
    <PortalHost container={container}>
      <PortalDepthContext.Provider value={depth + 1}>
        <LayerContext.Provider value={layer}>
          <div ref={rootRef} className={portalRoot} {...scope} dir={dir} style={carry}>{children}</div>
        </LayerContext.Provider>
      </PortalDepthContext.Provider>
    </PortalHost>
  );
}
