import { fireEvent, render } from "@testing-library/react";
import { useRef } from "react";
import { describe, expect, it, vi } from "vitest";

import { useAriaPress } from "./aria/press";

function Host({ tag, onClick, onPress, disabled }: { tag: "div" | "button"; onClick: () => void; onPress?: () => void; disabled?: boolean }) {
  const ref = useRef<HTMLElement | null>(null);
  const { pressProps } = useAriaPress({ disabled, onPress }, ref);
  const Tag = tag;
  return <Tag ref={ref as never} data-testid="host" {...(tag === "button" ? { type: "button" as const } : { tabIndex: 0 })} {...pressProps} onClick={onClick} />;
}

const key = (element: Element, name: string) => {
  fireEvent.keyDown(element, { key: name });
  fireEvent.keyUp(element, { key: name });
};

describe("useAriaPress", () => {
  it.each(["Enter", " "])("clicks a non-native element once for %j", (name) => {
    const onClick = vi.fn();
    const onPress = vi.fn();
    const view = render(<Host tag="div" onClick={onClick} onPress={onPress} />);
    key(view.getByTestId("host"), name);
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("presses once for each key press on a button", () => {
    const onPress = vi.fn();
    const view = render(<Host tag="button" onClick={() => {}} onPress={onPress} />);
    key(view.getByTestId("host"), "Enter");
    key(view.getByTestId("host"), " ");
    expect(onPress).toHaveBeenCalledTimes(2);
  });

  it("clicks a button once for Enter, since the browser click is held back", () => {
    const onClick = vi.fn();
    const view = render(<Host tag="button" onClick={onClick} />);
    key(view.getByTestId("host"), "Enter");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does nothing while disabled", () => {
    const onClick = vi.fn();
    const onPress = vi.fn();
    const view = render(<Host tag="div" disabled onClick={onClick} onPress={onPress} />);
    key(view.getByTestId("host"), "Enter");
    expect(onPress).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
  });
});
