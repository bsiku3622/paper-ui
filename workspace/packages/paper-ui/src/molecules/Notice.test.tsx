import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { Button } from "../atoms/Button";
import { PaperProvider } from "../theme/PaperProvider";
import { Icon } from "../primitives/Icon";
import { paintClass } from "../primitives/paint/Paint";
import { restingShadow } from "../primitives/paint/Surface.css";
import { NOTICE_TONES, STATUSES } from "../tokens";
import { Notice } from "./Notice";
import { noticeBody, noticeIcon } from "./Notice.css";

afterEach(cleanup);

const rendered = (props: Parameters<typeof Notice>[0] = {}) => {
  render(<Notice data-testid="notice" {...props}>Saved to the archive.</Notice>);
  return screen.getByTestId("notice");
};

describe("Notice", () => {
  it("[molecules.notice.role] is an alert for error and a status for info, success and warning", () => {
    for (const tone of ["info", "success", "warning"] as const) {
      expect(rendered({ tone }).getAttribute("role"), tone).toBe("status");
      cleanup();
    }
    expect(rendered({ tone: "error" }).getAttribute("role")).toBe("alert");
  });

  it("[molecules.notice.role] has no role when neutral, and none for any tone with live off", () => {
    expect(rendered().hasAttribute("role")).toBe(false);
    cleanup();
    for (const tone of NOTICE_TONES) {
      expect(rendered({ tone, live: "off" }).hasAttribute("role"), tone).toBe(false);
      cleanup();
    }
  });

  it("[molecules.notice.role] never has an aria-live of its own next to the role", () => {
    for (const tone of NOTICE_TONES) {
      expect(rendered({ tone }).hasAttribute("aria-live"), tone).toBe(false);
      cleanup();
    }
  });

  it("[molecules.notice.role] does not accept a role prop in its type", () => {
    // @ts-expect-error the role is chosen by the tone
    render(<Notice role="none">x</Notice>);
  });

  it("[molecules.notice.tone-spoken] speaks the tone word before the text for every tone but neutral", () => {
    for (const [tone, word] of [["info", "Information"], ["success", "Success"], ["warning", "Warning"], ["error", "Error"]] as const) {
      expect(rendered({ tone }).textContent, tone).toBe(`${word}: Saved to the archive.`);
      cleanup();
    }
    expect(rendered().textContent).toBe("Saved to the archive.");
  });

  it("[molecules.notice.tone-spoken] speaks the tone in the locale, and toneLabel replaces it", () => {
    const { unmount } = render(<PaperProvider storageKey={null} locale="ko"><Notice tone="warning" data-testid="notice">저장했습니다.</Notice></PaperProvider>);
    expect(screen.getByTestId("notice").textContent).toBe("주의: 저장했습니다.");
    unmount();
    render(<Notice tone="warning" toneLabel="Heads up" data-testid="notice">Check it.</Notice>);
    expect(screen.getByTestId("notice").textContent).toBe("Heads up: Check it.");
  });

  it("[molecules.notice.tone-spoken] hides the icon from assistive technology", () => {
    const root = rendered({ tone: "info" });
    const svg = root.querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg!.getAttribute("aria-hidden")).toBe("true");
  });

  it("[molecules.notice.paint] is the tone's soft Paint, and the muted Paint on sunken when neutral, with no shadow", () => {
    for (const tone of STATUSES) {
      const className = rendered({ tone }).className;
      for (const name of paintClass({ accent: tone, variant: "soft" }).split(" ")) expect(className, tone).toContain(name);
      expect(className, tone).not.toContain(restingShadow);
      cleanup();
    }
    const neutral = rendered().className;
    for (const name of paintClass({ variant: "muted", fill: "sunken" }).split(" ")) expect(neutral).toContain(name);
    expect(neutral).not.toContain(restingShadow);
  });

  it("[molecules.notice.slots] draws the tone's glyph by default, none when neutral, none for false, and a given node instead", () => {
    expect(rendered({ tone: "error" }).querySelectorAll("svg")).toHaveLength(1);
    cleanup();
    expect(rendered().querySelector("svg")).toBeNull();
    cleanup();
    expect(rendered({ tone: "error", icon: false }).querySelector("svg")).toBeNull();
    cleanup();
    const root = rendered({ tone: "info", icon: <Icon data-testid="mine"><path d="M1 1h2" /></Icon> });
    expect(root.querySelectorAll("svg")).toHaveLength(1);
    expect(screen.getByTestId("mine").parentElement!.className).toContain(noticeIcon);
    cleanup();
    expect(rendered({ icon: <Icon data-testid="mine"><path d="M1 1h2" /></Icon> }).querySelectorAll("svg")).toHaveLength(1);
  });

  it("[molecules.notice.slots] draws no title element for an empty title, and no glyph for icon null", () => {
    expect(rendered({ title: "" }).querySelector(`.${noticeBody}`)!.children).toHaveLength(1);
    cleanup();
    expect(rendered({ tone: "error", icon: null }).querySelector("svg")).toBeNull();
    cleanup();
    expect(rendered({ tone: "error", icon: null }).querySelector(`.${noticeIcon}`)).toBeNull();
  });

  it("[molecules.notice.tone-spoken] hides a custom icon node from assistive technology without it being wrapped in Icon", () => {
    const root = rendered({ tone: "info", icon: <span data-testid="mine">!</span> });
    expect(screen.getByTestId("mine").parentElement!.getAttribute("aria-hidden")).toBe("true");
    expect(root.contains(screen.getByTestId("mine"))).toBe(true);
  });

  it("[molecules.notice.slots] puts the title above the text and the action after both, as a control in the tab order", () => {
    const root = rendered({ title: "Heads up", action: <Button size="xs" variant="ghost" shape="rounded">Undo</Button> });
    const order = [screen.getByText("Heads up"), screen.getByText("Saved to the archive."), screen.getByRole("button", { name: "Undo" })];
    for (let index = 1; index < order.length; index += 1) {
      expect(order[index - 1]!.compareDocumentPosition(order[index]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect(root.contains(order[2]!)).toBe(true);
    expect(screen.getByRole("button", { name: "Undo" }).tabIndex).toBe(0);
  });

  it("[molecules.notice.targets] sends ref, native attributes, className and data-testid to the root", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Notice ref={ref} id="n" lang="ko" aria-label="Archive" className="mine" data-testid="notice">x</Notice>);
    const root = screen.getByTestId("notice");
    expect(ref.current).toBe(root);
    expect(root.id).toBe("n");
    expect(root.getAttribute("lang")).toBe("ko");
    expect(root.getAttribute("aria-label")).toBe("Archive");
    expect(root.className).toContain("mine");
  });
});
