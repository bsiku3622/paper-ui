import { createRef, type ReactElement } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { elevation } from "../index";
import { stickyTop } from "../styles/elevation.css";
import { Box } from "./Box";
import { Paint, paintClass } from "./paint/Paint";
import { Stack } from "./layout/Stack";
import { Surface, surfaceClass } from "./paint/Surface";
import { restingShadow, surfaceBorder, surfaceItem, surfaceRadius } from "./paint/Surface.css";
import { accentVariantClass, fillClass, hoverGate } from "../styles/color.css";
import { spaceClass } from "../styles/space.css";
import { ACCENTS, ELEVATIONS, FILLABLE_VARIANTS, SURFACE_FILLS, SURFACE_RADII, VARIANTS } from "../tokens";
import { stackRoot } from "./layout/flex.css";

const compiles = (...elements: ReactElement[]) => elements.length;

describe("Surface", () => {
  it("[primitives.surface.shadow] casts the resting shadow from a face, and leaves it to an elevation when there is one", () => {
    expect(surfaceClass({ fill: "raised", shadow: true }).split(" ")).toContain(restingShadow);
    expect(surfaceClass({ shadow: true }).split(" ")).not.toContain(restingShadow);
    expect(surfaceClass({ fill: "raised", shadow: true, elevation: "overlay" }).split(" ")).not.toContain(restingShadow);
    expect(surfaceClass({ fill: "raised", shadow: true, elevation: "sticky" }).split(" ")).toContain(restingShadow);
    render(<Surface data-testid="themed" theme="dark" />);
    expect(screen.getByTestId("themed").classList.contains(restingShadow)).toBe(false);
    compiles(
      <Surface fill="raised" shadow />,
      <Surface fill="raised" />,
      <Surface />,
      // @ts-expect-error A box with no face has nothing to cast a shadow from.
      <Surface shadow />,
    );
  });

  it("[primitives.surface.sticky-top] reads top on the sticky tier alone, and gives surfaceClass the same class", () => {
    render(<><Surface data-testid="sticky" elevation="sticky" top="lg" /><Surface data-testid="overlay" elevation="overlay" top="lg" /><Surface data-testid="ground" top="lg" /></>);
    expect(screen.getByTestId("sticky").classList.contains(stickyTop.lg)).toBe(true);
    expect(screen.getByTestId("overlay").classList.contains(stickyTop.lg)).toBe(false);
    expect(screen.getByTestId("ground").classList.contains(stickyTop.lg)).toBe(false);
    expect(surfaceClass({ elevation: "sticky", top: "none" })).toBe([elevation.sticky, stickyTop.none].join(" "));
  });

  it("[primitives.surface.border-side] draws its line all the way round, or along the side it names", () => {
    render(<><Surface data-testid="all" border /><Surface data-testid="side" border="bottom" /><Surface data-testid="none" /></>);
    expect(screen.getByTestId("all").classList.contains(surfaceBorder.all)).toBe(true);
    expect(screen.getByTestId("side").classList.contains(surfaceBorder.bottom)).toBe(true);
    expect(screen.getByTestId("side").classList.contains(surfaceBorder.all)).toBe(false);
    for (const line of Object.values(surfaceBorder)) expect(screen.getByTestId("none").classList.contains(line)).toBe(false);
  });

  it("[primitives.surface.classes] turns fill, border, radius and elevation into the classes of their own maps", () => {
    render(<Surface data-testid="surface" fill="raised" border radius="md" elevation="overlay" padding="md" />);
    const element = screen.getByTestId("surface");
    for (const className of [fillClass.raised, surfaceBorder.all, surfaceRadius.md, elevation.overlay, spaceClass.padding.md]) {
      expect(element.classList.contains(className), className).toBe(true);
    }
  });

  it("[primitives.surface.classes] [primitives.paint.class-functions] gives surfaceClass the same classes for everything but the theme", () => {
    expect(surfaceClass({ fill: "sunken", border: true, radius: "full", elevation: "modal" })).toBe(
      [fillClass.sunken, surfaceBorder.all, surfaceRadius.full, elevation.modal].join(" "),
    );
    expect(surfaceClass({})).toBe("");
    for (const fill of SURFACE_FILLS) expect(surfaceClass({ fill }), fill).toBe(fillClass[fill]);
  });

  it("[primitives.surface.classes] stays one element when it stands on Stack, and keeps Stack's own classes and props", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<Surface as={Stack} ref={ref} data-testid="surface" gap="md" fill="raised" border align="center" />);
    expect(container.querySelectorAll("*")).toHaveLength(1);
    const element = screen.getByTestId("surface");
    expect(ref.current).toBe(element);
    for (const className of [stackRoot, spaceClass.gap.md, fillClass.raised, surfaceBorder.all]) expect(element.classList.contains(className), className).toBe(true);
  });

  it("[primitives.surface.classes] takes each tier's class from the public elevation map, and nothing else with it", () => {
    expect(Object.keys(elevation)).toEqual([...ELEVATIONS]);
    expect(new Set(Object.values(elevation)).size).toBe(ELEVATIONS.length);
    for (const tier of ELEVATIONS) {
      render(<Surface data-testid={tier} elevation={tier} />);
      expect(screen.getByTestId(tier).getAttribute("class"), tier).toBe(elevation[tier]);
      expect(surfaceClass({ elevation: tier }), tier).toBe(elevation[tier]);
    }
  });

  it("[primitives.surface.item] makes a hoverable Surface an item, and gives surfaceClass the same class", () => {
    render(<Surface data-testid="item" hoverable fill="raised" />);
    expect(screen.getByTestId("item").classList.contains(surfaceItem)).toBe(true);
    expect(surfaceClass({ hoverable: true, fill: "raised" })).toBe([fillClass.raised, surfaceItem].join(" "));
    expect(surfaceClass({ fill: "raised" })).not.toContain(surfaceItem);
  });

  it("[primitives.surface.item] sets data-selected from selected and never relays selected into a class", () => {
    render(<><Surface data-testid="on" hoverable selected /><Surface data-testid="off" hoverable selected={false} /><Surface data-testid="bare" selected /></>);
    expect(screen.getByTestId("on").getAttribute("data-selected")).toBe("true");
    expect(screen.getByTestId("off").hasAttribute("data-selected")).toBe(false);
    expect(screen.getByTestId("on").className).toBe(screen.getByTestId("off").className);
    expect(screen.getByTestId("bare").getAttribute("data-selected")).toBe("true");
    expect(screen.getByTestId("bare").getAttribute("class") ?? "").toBe("");
  });

  it("[primitives.surface.no-role] adds no button role and no Tab stop: the element's meaning is the caller's to choose", () => {
    render(<><Surface data-testid="div" fill="raised" hoverable /><Surface as="section" data-testid="section" fill="raised" /></>);
    for (const id of ["div", "section"]) {
      expect(screen.getByTestId(id).hasAttribute("role"), id).toBe(false);
      expect(screen.getByTestId(id).hasAttribute("tabindex"), id).toBe(false);
    }
  });

  it("[primitives.surface.prop-table] names its values from the vocabulary, and sets data-selected for selected", () => {
    for (const fill of SURFACE_FILLS) {
      const view = render(<Surface data-testid="surface" fill={fill} />);
      expect(screen.getByTestId("surface").classList.contains(fillClass[fill]), fill).toBe(true);
      view.unmount();
    }
    for (const radius of SURFACE_RADII) {
      const view = render(<Surface data-testid="surface" radius={radius} />);
      expect(screen.getByTestId("surface").classList.contains(surfaceRadius[radius]), radius).toBe(true);
      view.unmount();
    }
    render(<Surface data-testid="on" selected />);
    expect(screen.getByTestId("on").getAttribute("data-selected")).toBe("true");
  });

  it("[primitives.surface.classes] [foundations.layout.elevation-vocabulary] paints nothing it was not asked to", () => {
    render(<Surface data-testid="plain" />);
    expect(screen.getByTestId("plain").getAttribute("class") ?? "").toBe("");
  });

  it("[primitives.surface.classes] takes paint props that Box and the layout primitives do not", () => {
    compiles(
      <Surface as={Stack} gap="md" fill="raised" />,
      <Surface as={Stack} gap="md" align="center" justify="between" theme="inverse" border radius="lg" elevation="lifted" padding="md" />,
      <Surface as="section" fill="sunken" border />,
      // @ts-expect-error fill is Surface's, and Stack paints nothing
      <Stack fill="raised" />,
      // @ts-expect-error border is Surface's, and Box paints nothing
      <Box border />,
      // @ts-expect-error theme is Surface's
      <Box theme="dark" />,
      // @ts-expect-error radius is Surface's
      <Box radius="md" />,
      // @ts-expect-error elevation is Surface's
      <Box elevation="lifted" />,
      // @ts-expect-error a layout primitive takes no accent
      <Stack accent="info" />,
      // @ts-expect-error as={Stack} keeps Stack's prop names
      <Surface as={Stack} gapp="md" />,
      // @ts-expect-error wrap is Inline's, not Stack's
      <Surface as={Stack} wrap />,
    );
  });
});

describe("Paint", () => {
  it("[primitives.paint.classes] picks the accent × variant class, and solid when the variant is left out", () => {
    for (const accent of ACCENTS) {
      for (const variant of VARIANTS) expect(paintClass({ accent, variant }), `${accent} ${variant}`).toBe(accentVariantClass[accent][variant]);
      expect(paintClass({ accent }), accent).toBe(accentVariantClass[accent].solid);
    }
  });

  it("[primitives.paint.classes] paints nothing without an accent, and adds the hover gate only to what asks for it", () => {
    expect(paintClass({})).toBe("");
    expect(paintClass({ variant: "soft" })).toBe("");
    expect(paintClass({ accent: "info", variant: "soft" })).not.toContain(hoverGate);
    expect(paintClass({ accent: "info", variant: "soft", hoverable: true })).toBe([accentVariantClass.info.soft, hoverGate].join(" "));
  });

  it("[primitives.paint.classes] puts no line or ink on without an accent, yet still paints a fill and a shadow", () => {
    expect(paintClass({ variant: "ghost", fill: "raised" })).toBe(fillClass.raised);
    expect(paintClass({ variant: "ghost", fill: "raised", shadow: true }).split(" ")).toEqual([fillClass.raised, restingShadow]);
    expect(paintClass({ variant: "solid", shadow: true })).toBe(restingShadow);
    expect(paintClass({ variant: "solid" })).toBe("");
  });

  it("[primitives.paint.fill] paints a fill only on a variant with no face of its own, with the class a Surface uses", () => {
    for (const variant of FILLABLE_VARIANTS) {
      for (const fill of SURFACE_FILLS) expect(paintClass({ accent: "primary", variant, fill }).split(" "), `${variant} ${fill}`).toContain(fillClass[fill]);
      for (const fill of SURFACE_FILLS) expect(paintClass({ accent: "primary", variant }).split(" "), variant).not.toContain(fillClass[fill]);
    }
    for (const variant of ["solid", "soft"] as const) expect(paintClass({ accent: "primary", variant, fill: "raised" }).split(" "), variant).not.toContain(fillClass.raised);
    compiles(
      <Paint variant="hairline" fill="sunken" />,
      <Paint variant="ghost" />,
      // @ts-expect-error A variant that paints its own face takes no fill.
      <Paint variant="solid" fill="raised" />,
      // @ts-expect-error The default variant is solid.
      <Paint fill="raised" />,
    );
  });

  it("[primitives.paint.shadow] casts the resting shadow only from a face, and draws what the types refuse no differently", () => {
    for (const variant of ["solid", "soft"] as const) expect(paintClass({ accent: "primary", variant, shadow: true }).split(" "), variant).toContain(restingShadow);
    for (const variant of FILLABLE_VARIANTS) {
      expect(paintClass({ accent: "primary", variant, shadow: true }).split(" "), variant).not.toContain(restingShadow);
      expect(paintClass({ accent: "primary", variant, fill: "raised", shadow: true }).split(" "), variant).toContain(restingShadow);
    }
    compiles(
      <Paint variant="solid" shadow />,
      <Paint variant="ghost" fill="raised" shadow />,
      <Paint variant="hairline" fill="raised" shadow />,
      // @ts-expect-error No fill, no face, no shadow.
      <Paint variant="hairline" shadow />,
    );
  });

  it("[primitives.paint.classes] renders one element that carries the paint classes beside its own", () => {
    const { container } = render(<Paint data-testid="paint" accent="success" variant="hairline" hoverable padding="sm" className="mine" />);
    expect(container.querySelectorAll("*")).toHaveLength(1);
    const element = screen.getByTestId("paint");
    for (const className of [accentVariantClass.success.hairline, hoverGate, spaceClass.padding.sm, "mine"]) expect(element.classList.contains(className), className).toBe(true);
  });

  it("[primitives.paint.selected] sets data-selected from selected, with the same class selected or not", () => {
    render(<><Paint data-testid="on" accent="info" variant="ghost" selected /><Paint data-testid="off" accent="info" variant="ghost" /></>);
    expect(screen.getByTestId("on").getAttribute("data-selected")).toBe("true");
    expect(screen.getByTestId("off").hasAttribute("data-selected")).toBe(false);
    expect(screen.getByTestId("on").className).toBe(screen.getByTestId("off").className);
  });

  it("[primitives.paint.classes] takes the accent props that Box does not", () => {
    compiles(
      <Paint accent="error" variant="soft" hoverable selected />,
      <Surface fill="raised" hoverable selected />,
      // @ts-expect-error selected is Surface's and Paint's
      <Box selected />,
      <Paint as="span" accent="info" />,
      // @ts-expect-error accent is Paint's
      <Box accent="info" />,
      // @ts-expect-error hoverable is Paint's
      <Box hoverable />,
    );
  });
});
