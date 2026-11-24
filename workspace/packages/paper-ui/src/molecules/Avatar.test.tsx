import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { controlClass } from "../primitives/control/Control";
import { paintClass } from "../primitives/paint/Paint";
import { restingShadow } from "../primitives/paint/Surface.css";
import { PaperProvider } from "../theme/PaperProvider";
import { ACCENTS, CONTROL_SIZES } from "../tokens";
import { Avatar, initialsOf } from "./Avatar";
import { avatarImage } from "./Avatar.css";

afterEach(cleanup);

const rendered = (props: Partial<Parameters<typeof Avatar>[0]> = {}) => {
  render(<Avatar name="Ada Lovelace" data-testid="avatar" {...props} />);
  return screen.getByTestId("avatar");
};

const has = (className: string, expected: string) => {
  for (const name of expected.split(" ").filter(Boolean)) expect(className).toContain(name);
};

describe("Avatar", () => {
  it("[molecules.avatar.name] is a role img named by name", () => {
    const root = rendered();
    expect(root.getAttribute("role")).toBe("img");
    expect(root.getAttribute("aria-label")).toBe("Ada Lovelace");
    expect(screen.getByRole("img", { name: "Ada Lovelace" })).toBe(root);
  });

  it("[molecules.avatar.name] is hidden from assistive technology and has no role when decorative", () => {
    const root = rendered({ decorative: true });
    expect(root.getAttribute("aria-hidden")).toBe("true");
    expect(root.hasAttribute("role")).toBe(false);
    expect(root.hasAttribute("aria-label")).toBe(false);
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("[molecules.avatar.name] is decorative, not an unnamed image, when the name is empty", () => {
    for (const name of ["", "   "]) {
      const root = rendered({ name });
      expect(root.getAttribute("aria-hidden")).toBe("true");
      expect(root.hasAttribute("role")).toBe(false);
      expect(root.hasAttribute("aria-label")).toBe(false);
      cleanup();
    }
  });

  it("[molecules.avatar.initials] takes the first letter of the first and last word, upper-cased", () => {
    expect(initialsOf("Ada Lovelace")).toBe("AL");
    expect(initialsOf("ada king lovelace")).toBe("AL");
    expect(initialsOf("  Ada   Lovelace  ")).toBe("AL");
  });

  it("[molecules.avatar.initials] takes the first letter of a single word, so a Korean name shows its first syllable", () => {
    expect(initialsOf("Cher")).toBe("C");
    expect(initialsOf("백재원")).toBe("백");
    expect(initialsOf("김 민수")).toBe("김민");
  });

  it("[molecules.avatar.initials] counts code points, not code units, and has none for an empty name", () => {
    expect(initialsOf("𠮷野 家")).toBe("𠮷家");
    expect(initialsOf("")).toBe("");
    expect(initialsOf("   ")).toBe("");
  });

  it("[molecules.avatar.initials] draws the initials as the text", () => {
    expect(rendered({ name: "Ada Lovelace" }).textContent).toBe("AL");
  });

  it("[molecules.avatar.image] draws an image with an empty alt in place of the initials", () => {
    const root = rendered({ src: "/me.png" });
    const image = root.querySelector("img")!;
    expect(image.getAttribute("src")).toBe("/me.png");
    expect(image.getAttribute("alt")).toBe("");
    expect(image.className).toContain(avatarImage);
    expect(root.textContent).toBe("");
  });

  it("[molecules.avatar.image] falls back to the initials when the image fails, and tries a new src again", () => {
    const view = render(<Avatar name="Ada Lovelace" src="/gone.png" data-testid="avatar" />);
    fireEvent.error(view.container.querySelector("img")!);
    expect(view.container.querySelector("img")).toBeNull();
    expect(screen.getByTestId("avatar").textContent).toBe("AL");
    view.rerender(<Avatar name="Ada Lovelace" src="/back.png" data-testid="avatar" />);
    expect(view.container.querySelector("img")!.getAttribute("src")).toBe("/back.png");
  });

  it("[molecules.avatar.image] shows the initials for an empty src", () => {
    const root = rendered({ src: "" });
    expect(root.querySelector("img")).toBeNull();
    expect(root.textContent).toBe("AL");
  });

  it("[molecules.avatar.paint] is the muted Paint on sunken by default, the soft Paint of an accent when given, with no shadow", () => {
    const neutral = rendered().className;
    has(neutral, paintClass({ variant: "muted", fill: "sunken" }));
    expect(neutral).not.toContain(restingShadow);
    cleanup();
    for (const accent of ACCENTS) {
      const className = rendered({ accent }).className;
      has(className, paintClass({ accent, variant: "soft" }));
      expect(className, accent).not.toContain(restingShadow);
      cleanup();
    }
  });

  it("[molecules.avatar.sizes] is the square of the icon control of its size, md by default, pill by default", () => {
    has(rendered().className, controlClass({ size: "md", anatomy: "icon", shape: "pill", fontSize: "caption" }));
    cleanup();
    for (const size of CONTROL_SIZES) {
      has(rendered({ size }).className, controlClass({ size, anatomy: "icon", shape: "pill" }).split(" ").slice(0, 2).join(" "));
      cleanup();
    }
  });

  it("[molecules.avatar.sizes] sets the font by size: label for xs and sm, caption for md, body for lg and xl", () => {
    const font = (size: (typeof CONTROL_SIZES)[number], fontSize: "label" | "caption" | "body") => {
      has(rendered({ size }).className, controlClass({ size, anatomy: "icon", shape: "pill", fontSize }));
      cleanup();
    };
    font("xs", "label");
    font("sm", "label");
    font("md", "caption");
    font("lg", "body");
    font("xl", "body");
  });

  it("[molecules.avatar.sizes] takes the shape given, and the shape of the app's controls", () => {
    has(rendered({ shape: "small" }).className, controlClass({ anatomy: "icon", shape: "small", fontSize: "caption" }));
    cleanup();
    render(<PaperProvider storageKey={null} controlShape="sharp"><Avatar name="Ada" data-testid="avatar" /></PaperProvider>);
    has(screen.getByTestId("avatar").className, controlClass({ anatomy: "icon", shape: "sharp", fontSize: "caption" }));
  });

  it("[molecules.avatar.name] sends ref and native attributes, className and data-testid to the one visible span", () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Avatar ref={ref} name="Ada" id="me" lang="en" className="mine" data-testid="avatar" />);
    const root = screen.getByTestId("avatar");
    expect(ref.current).toBe(root);
    expect(root.tagName).toBe("SPAN");
    expect(root.id).toBe("me");
    expect(root.getAttribute("lang")).toBe("en");
    expect(root.className).toContain("mine");
  });
});

describe("Avatar.Group", () => {
  const people = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Mary Jackson", "Katherine Johnson", "Tim Berners"];
  const group = (props: Partial<Parameters<typeof Avatar.Group>[0]> = {}, count = people.length) => {
    render(
      <Avatar.Group data-testid="group" {...props}>
        {people.slice(0, count).map((name) => <Avatar key={name} name={name} />)}
      </Avatar.Group>,
    );
    return screen.getByTestId("group");
  };

  it("[molecules.avatar.group] shows the first four and an overflow chip named by the count", () => {
    const root = group();
    expect(screen.getAllByRole("img")).toHaveLength(5);
    expect(screen.getByRole("img", { name: "Mary Jackson" })).not.toBeNull();
    expect(screen.queryByRole("img", { name: "Katherine Johnson" })).toBeNull();
    const chip = screen.getByRole("img", { name: "2 more" });
    expect(chip.textContent).toBe("+2");
    expect(root.lastElementChild).toBe(chip);
  });

  it("[molecules.avatar.group] shows no chip when everyone fits, and honours max", () => {
    group({}, 4);
    expect(screen.getAllByRole("img")).toHaveLength(4);
    expect(screen.queryByText(/^\+/)).toBeNull();
    cleanup();
    group({ max: 2 });
    expect(screen.getAllByRole("img")).toHaveLength(3);
    expect(screen.getByRole("img", { name: "4 more" }).textContent).toBe("+4");
    cleanup();
    group({ max: 0 });
    expect(screen.getAllByRole("img")).toHaveLength(1);
  });

  it("[molecules.avatar.group] names the chip in the locale, and moreLabel replaces it with its count", () => {
    const { unmount } = render(
      <PaperProvider storageKey={null} locale="ko">
        <Avatar.Group max={1}>{people.slice(0, 3).map((name) => <Avatar key={name} name={name} />)}</Avatar.Group>
      </PaperProvider>,
    );
    expect(screen.getByRole("img", { name: "외 2명" })).not.toBeNull();
    unmount();
    render(<Avatar.Group max={1} moreLabel="and {count} others">{people.slice(0, 3).map((name) => <Avatar key={name} name={name} />)}</Avatar.Group>);
    expect(screen.getByRole("img", { name: "and 2 others" })).not.toBeNull();
  });

  it("[molecules.avatar.group] is a group named by label when given, and a plain element otherwise", () => {
    const named = group({ label: "Reviewers" }, 2);
    expect(named.getAttribute("role")).toBe("group");
    expect(screen.getByRole("group", { name: "Reviewers" })).toBe(named);
    cleanup();
    expect(group({}, 2).hasAttribute("role")).toBe(false);
  });

  it("[molecules.avatar.group] hands its size to its Avatars unless one has its own, and draws the chip at that size", () => {
    render(
      <Avatar.Group size="lg" max={2}>
        <Avatar name="Ada" data-testid="a" />
        <Avatar name="Grace" size="sm" data-testid="b" />
        <Avatar name="Alan" />
      </Avatar.Group>,
    );
    const lg = controlClass({ size: "lg", anatomy: "icon" }).split(" ").slice(0, 2).join(" ");
    const sm = controlClass({ size: "sm", anatomy: "icon" }).split(" ").slice(0, 2).join(" ");
    has(screen.getByTestId("a").className, lg);
    has(screen.getByTestId("b").className, sm);
    has(screen.getByRole("img", { name: "1 more" }).className, lg);
  });

  it("[molecules.avatar.group] hands its shape to its Avatars unless one has its own, and draws the chip in that shape", () => {
    render(
      <Avatar.Group shape="sharp" max={2}>
        <Avatar name="Ada" data-testid="a" />
        <Avatar name="Grace" shape="small" data-testid="b" />
        <Avatar name="Alan" />
      </Avatar.Group>,
    );
    const sharp = controlClass({ anatomy: "icon", shape: "sharp" }).split(" ").slice(0, 2).join(" ");
    const small = controlClass({ anatomy: "icon", shape: "small" }).split(" ").slice(0, 2).join(" ");
    has(screen.getByTestId("a").className, sharp);
    has(screen.getByTestId("b").className, small);
    has(screen.getByRole("img", { name: "1 more" }).className, sharp);
  });

  it("[molecules.avatar.group] counts only direct Avatar elements, so a fragment counts as one", () => {
    render(
      <Avatar.Group max={1}>
        <Avatar name="Ada" />
        <>
          <Avatar name="Grace" />
          <Avatar name="Alan" />
        </>
      </Avatar.Group>,
    );
    expect(screen.getByRole("img", { name: "1 more" })).not.toBeNull();
  });

  it("[molecules.avatar.group] sends ref and native attributes, className and data-testid to the one root", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Avatar.Group ref={ref} id="people" className="mine" data-testid="group"><Avatar name="Ada" /></Avatar.Group>);
    const root = screen.getByTestId("group");
    expect(ref.current).toBe(root);
    expect(root.id).toBe("people");
    expect(root.className).toContain("mine");
  });
});
