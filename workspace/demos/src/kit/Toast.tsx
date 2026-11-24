import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

import { announce, Box, Button, elevation, Inline, Portal, Stack, Surface, Text } from "@studio-baeks/paper-ui";

import { toastDock, toastItem } from "./kit.css";

type ToastOptions = { tone?: "error"; action?: { label: string; onSelect: () => void } };
type ToastEntry = ToastOptions & { id: number; message: string };

const Ctx = createContext<(message: string, options?: ToastOptions) => void>(() => {});
export const useToast = () => useContext(Ctx);

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [entries, setEntries] = useState<ToastEntry[]>([]);
  const next = useRef(0);
  const timers = useRef(new Map<number, number>());
  const stop = useCallback((id: number) => {
    window.clearTimeout(timers.current.get(id));
    timers.current.delete(id);
  }, []);
  const dismiss = useCallback((id: number) => {
    stop(id);
    setEntries((now) => now.filter((entry) => entry.id !== id));
  }, [stop]);
  const start = useCallback((id: number, action: boolean) => {
    stop(id);
    timers.current.set(id, window.setTimeout(() => dismiss(id), action ? 6000 : 3500));
  }, [stop, dismiss]);
  const resume = useCallback((node: HTMLElement, entry: ToastEntry) => {
    window.setTimeout(() => {
      if (!node.isConnected || node.matches(":hover, :focus-within")) return;
      start(entry.id, Boolean(entry.action));
    });
  }, [start]);
  useEffect(() => {
    const live = timers.current;
    return () => { live.forEach((timer) => window.clearTimeout(timer)); live.clear(); };
  }, []);
  const toast = useCallback((message: string, options: ToastOptions = {}) => {
    const id = next.current++;
    setEntries((now) => [...now.slice(-2), { id, message, ...options }]);
    announce(message);
    start(id, Boolean(options.action));
  }, [start]);
  return (
    <Ctx.Provider value={toast}>
      {children}
      {entries.length > 0 ? (
        <Portal>
          <Box className={`${elevation.toast} ${toastDock}`}>
            <Stack gap="sm" align="center">
              {entries.map((entry) => (
                <Surface key={entry.id} theme="inverse" fill="canvas" radius="full" elevation="toast" paddingX="lg" paddingY="sm" className={toastItem}
                  onMouseEnter={() => stop(entry.id)} onMouseLeave={(event) => resume(event.currentTarget, entry)}
                  onFocus={() => stop(entry.id)} onBlur={(event) => resume(event.currentTarget, entry)}>
                  <Inline gap="md" align="center">
                    <Text as="span" ink={entry.tone === "error" ? "error" : undefined}>{entry.message}</Text>
                    {entry.action ? (
                      <Button size="xs" variant="ghost" onClick={() => { entry.action!.onSelect(); dismiss(entry.id); }}>{entry.action.label}</Button>
                    ) : null}
                  </Inline>
                </Surface>
              ))}
            </Stack>
          </Box>
        </Portal>
      ) : null}
    </Ctx.Provider>
  );
};
