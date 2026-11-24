import { Box, Inline, Paint, Progress, Stack, Surface, Text } from "@studio-baeks/paper-ui";
import type { Accent } from "@studio-baeks/paper-ui/tokens";

export type MeterProps = {
  value: number;
  label?: string;
  name?: string;
  valueText?: string;
  tone?: Accent;
  weight?: "thin" | "base" | "thick";
  progress?: boolean;
};

// `weight` sizes the role=meter bar only; `progress` draws Paper's Progress at its own height.
const HEIGHT = { thin: "0.25rem", base: "0.375rem", thick: "0.625rem" } as const;

export const Meter = ({ value, label, name, valueText, tone = "primary", weight = "base", progress = false }: MeterProps) => {
  const clamped = Math.min(1, Math.max(0, value));
  const bar = progress ? (
    <Progress variant="line" accent={tone} value={clamped} aria-label={name ?? label ?? valueText ?? "진행률"} aria-valuetext={valueText} />
  ) : (
    <Surface
      fill="sunken"
      radius="full"
      overflow="hidden"
      height={HEIGHT[weight]}
      role="meter"
      aria-label={name ?? label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      aria-valuetext={valueText}
    >
      <Paint accent={tone} variant="solid" height="full" width={`${clamped * 100}%`} />
    </Surface>
  );
  if (!label && !valueText) return bar;
  return (
    <Stack gap="xs">
      <Inline justify="between" gap="sm">
        {label ? <Text as="span" variant="caption" ink="secondary" truncate>{label}</Text> : <Box />}
        {valueText ? <Text as="span" variant="caption" ink="secondary" numeric>{valueText}</Text> : null}
      </Inline>
      {bar}
    </Stack>
  );
};
