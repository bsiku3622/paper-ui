import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useNameWarning } from "./useNameWarning";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

const Part = ({ named }: { named: boolean }) => {
  useNameWarning("Part", named);
  return null;
};

describe("useNameWarning", () => {
  it("[atoms.names.dev-warning] logs one line for the part on mount when it has no name, and none when it has one", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const view = render(<Part named={false} />);
      view.rerender(<Part named={false} />);
      expect(error).toHaveBeenCalledTimes(1);
      expect(String(error.mock.calls[0]?.[0])).toBe("[paper-ui] Part needs an accessible name: pass aria-label or aria-labelledby.");
      error.mockClear();
      render(<Part named />);
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
    }
  });

  it("[atoms.names.dev-warning] stays silent in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      render(<Part named={false} />);
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
    }
  });
});
