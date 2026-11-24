import { Fragment, useLayoutEffect, useState, type ReactNode } from "react";

import {
  Badge,
  Box,
  Button,
  Checkbox,
  Divider,
  Field,
  Grid,
  Inline,
  Label,
  Link,
  Marker,
  Radio,
  Select,
  Spinner,
  Stack,
  Surface,
  Switch,
  Text,
  Textarea,
} from "@studio-baeks/paper-ui";
import { CONTROL_SIZES, STATUSES, SURFACE_FILLS, TEXT_VARIANTS, tokens, type ControlSize } from "@studio-baeks/paper-ui/tokens";

import { Dot } from "../compositions/Dot";
import { InfoIcon, SearchIcon } from "../compositions/icons";
import { useWords, type Bilingual } from "../site/locale";
import { PageHeader } from "../site/PageHeader";
import { SectionHeading } from "../site/SectionHeading";
import { Boards } from "./Boards";
import { Computed, px } from "./foundations/kit";

const Section = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <Stack as="section" gap="lg" id={id}>
    <SectionHeading title={title} />
    <Surface fill="raised" radius="lg" shadow padding="lg" overflowX="auto"><Stack gap="lg">{children}</Stack></Surface>
  </Stack>
);

const ROW = { base: "minmax(0, 1fr)", lg: "12rem minmax(0, 1fr)" };

const Spec = ({ label, testid, children }: { label: ReactNode; testid?: string; children: ReactNode }) => (
  <Grid columns={ROW} gap="md" align="center" data-testid={testid}>
    <Text variant="caption">{label}</Text>
    <Inline gap="md" wrap align="center">
      {children}
    </Inline>
  </Grid>
);

const useDrawn = () => {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [drawn, setDrawn] = useState("");
  useLayoutEffect(() => {
    if (!node) return;
    const read = () => {
      const style = getComputedStyle(node);
      setDrawn(`${Math.round(parseFloat(style.fontSize))} / ${Math.round(parseFloat(style.lineHeight))} · ${style.fontWeight}`);
    };
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, [node]);
  return [setNode, drawn] as const;
};

const TypeRow = ({ variant, family, name, testid, children }: { variant: (typeof TEXT_VARIANTS)[number]; family?: "mono"; name: string; testid: string; children: ReactNode }) => {
  const [ref, drawn] = useDrawn();
  return (
    <Grid columns={ROW} gap="md" align="baseline">
      <Stack gap="xs">
        <Text variant="caption" as="span">{name}</Text>
        <Text variant="caption" family="mono" ink="tertiary" as="span" data-testid={`drawn-${testid}`}>{drawn}</Text>
      </Stack>
      <Text ref={ref} variant={variant} family={family} as="span" data-testid={`text-${testid}`}>
        {children}
      </Text>
    </Grid>
  );
};

const MONO_DEMO: Partial<Record<(typeof TEXT_VARIANTS)[number], string>> = {
  title: "paper-ui",
  body: 'const paper = "ui"; // 0123',
};

const SIZE_NAMES: Record<ControlSize, string> = { xs: "tool", sm: "compact", md: "default", lg: "roomy", xl: "spacious" };

type OverviewWords = {
  description: string;
  typeNote: string;
  fillLabel: string;
  accentLabel: string;
  surfaceTitle: string;
  surfaceLabel: string;
  radiusLabel: (sm: string, md: string, lg: string) => string;
  atomsDescription: string;
  togetherTitle: string;
  alignLabel: string;
  searchPlaceholder: string;
  search: string;
  run: string;
  serif: string;
  fieldOf: (size: string) => string;
  selectOf: (size: string) => string;
  baseLabel: string;
  valueLabel: string;
  pillLabel: string;
  all: string;
  marksLabel: string;
  checkboxOn: string;
  checkboxOff: string;
  radioOn: string;
  radioOff: string;
  switchOn: string;
  selectBase: string;
  selectPill: string;
  adornSearch: string;
  password: string;
  amountPrefix: string;
  weightSuffix: string;
  info: string;
  badge: string;
  button: string;
  adornmentsLabel: string;
  clearable: string;
  recessedLabel: string;
  taskSearch: string;
  taskSearchLabel: string;
  labelFieldLabel: string;
  name: string;
  input: string;
  noSpaces: string;
  amount: string;
  digitsOnly: string;
  fullWidthLabel: string;
  fullWidth: string;
  otherTitle: string;
  link: string;
  linkLabel: string;
  markerLead: string;
  markerWord: string;
  markerTail: string;
};

const OVERVIEW: Bilingual<OverviewWords> = {
  ko: {
    description: "Paper UI의 토큰과 기반 요소, 개별 컨트롤을 한곳에서 살펴봅니다.",
    typeNote: "숫자는 그려진 글자를 잰 크기 / 줄 · 굵기입니다. · mono 줄은 바로 위 역할에 family=\"mono\"를 준 모습입니다.",
    fillLabel: "fill — 면의 깊이 (Surface 의 구조 축, 색 아님)",
    accentLabel: "accent — 상태 점(solid) · 잉크 · Badge",
    surfaceTitle: "Surface · 면",
    surfaceLabel: "fill + border (붙은 면의 헤어라인) · inverse (검은 판)",
    radiusLabel: (sm, md, lg) => `radius — 작은 면 ${sm} · 카드 ${md} · 큰 면 ${lg}`,
    atomsDescription: "크기가 있는 Atom마다 한 판입니다. 왼쪽은 한 축의 모든 값을 다섯 크기에 맞세운 표이고, 오른쪽은 그 표를 그릴 상태와 나머지 prop입니다. 상태는 포인터나 키보드 없이 미리보기로 그리고, 모든 상태를 펼치면 표가 상태마다 되풀이됩니다.",
    togetherTitle: "정렬 · 조합",
    alignLabel: "정렬 (Field ⇄ Button, 같은 baseline)",
    searchPlaceholder: "검색…",
    search: "검색",
    run: "실행",
    serif: "본명조",
    fieldOf: (size) => `입력칸 ${size}`,
    selectOf: (size) => `선택 ${size}`,
    baseLabel: "라벨 padding",
    valueLabel: "값 padding",
    pillLabel: "shape=pill — 검색 한 줄 (Field · Select · Button 같은 곡선)",
    all: "전체",
    marksLabel: "작은 표식 — 한 줄에 세웠을 때 (md)",
    checkboxOn: "켜진 체크박스",
    checkboxOff: "꺼진 체크박스",
    radioOn: "켜진 라디오",
    radioOff: "꺼진 라디오",
    switchOn: "켜진 스위치",
    selectBase: "기본 Select",
    selectPill: "알약 Select",
    adornSearch: "아이콘이 있는 검색",
    password: "비밀번호",
    amountPrefix: "금액 ($)",
    weightSuffix: "무게 (kg)",
    info: "정보",
    badge: "배지",
    button: "버튼",
    adornmentsLabel: "Field 어도먼트 — 아이콘 · clear · 비밀번호 · prefix/suffix",
    clearable: "지울 값",
    recessedLabel: "Field recessed — sunken surface · leading icon · trailing shortcut",
    taskSearch: "작업 검색...",
    taskSearchLabel: "작업 검색",
    labelFieldLabel: "Label · Field — 화면에서 필요한 조합을 구성합니다",
    name: "이름",
    input: "입력",
    noSpaces: "공백 없이 입력하세요",
    amount: "금액",
    digitsOnly: "숫자만 입력하세요",
    fullWidthLabel: "fullWidth — 폼 · 모바일에서 가로를 채운다",
    fullWidth: "가로 꽉",
    otherTitle: "그 밖의 Atom",
    link: "링크",
    linkLabel: "Link · Divider · Icon",
    markerLead: "문장 속 낱말에 ",
    markerWord: "칠",
    markerTail: "을 깝니다",
  },
  en: {
    description: "Paper UI's tokens, foundations and individual controls in one place.",
    typeNote: "The numbers are the measured size / line · weight of the drawn text. The mono row is the role just above it with family=\"mono\".",
    fillLabel: "fill — depth of a face (Surface's structural axis, not a color)",
    accentLabel: "accent — status dot (solid) · ink · Badge",
    surfaceTitle: "Surface",
    surfaceLabel: "fill + border (hairline on a flat face) · inverse (the dark slab)",
    radiusLabel: (sm, md, lg) => `radius — small face ${sm} · card ${md} · large face ${lg}`,
    atomsDescription: "One board for every Atom that has a size. On the left, every value of one axis against the five sizes; on the right, the state the table is drawn in and the remaining props. States are drawn by preview, without a pointer or keyboard; spread all states and the table repeats once per state.",
    togetherTitle: "Alignment and combinations",
    alignLabel: "Alignment (Field ⇄ Button, same baseline)",
    searchPlaceholder: "Search…",
    search: "Search",
    run: "Run",
    serif: "Serif",
    fieldOf: (size) => `field ${size}`,
    selectOf: (size) => `select ${size}`,
    baseLabel: "label padding",
    valueLabel: "value padding",
    pillLabel: "shape=pill — one search row (Field · Select · Button, the same curve)",
    all: "All",
    marksLabel: "Small marks — side by side in one row (md)",
    checkboxOn: "Checked checkbox",
    checkboxOff: "Unchecked checkbox",
    radioOn: "Selected radio",
    radioOff: "Unchecked radio",
    switchOn: "Switch on",
    selectBase: "Base select",
    selectPill: "Pill select",
    adornSearch: "Search with icon",
    password: "Password",
    amountPrefix: "Amount ($)",
    weightSuffix: "Weight (kg)",
    info: "Info",
    badge: "Badge",
    button: "Button",
    adornmentsLabel: "Field adornments — icon · clear · password · prefix/suffix",
    clearable: "Value to clear",
    recessedLabel: "Field recessed — sunken surface · leading icon · trailing shortcut",
    taskSearch: "Search tasks...",
    taskSearchLabel: "Search tasks",
    labelFieldLabel: "Label · Field — compose the combination a screen needs",
    name: "Name",
    input: "Enter",
    noSpaces: "Enter without spaces",
    amount: "Amount",
    digitsOnly: "Enter digits only",
    fullWidthLabel: "fullWidth — fills the row in forms and on mobile",
    fullWidth: "Full width",
    otherTitle: "Other Atoms",
    link: "Link",
    linkLabel: "Link · Divider · Icon",
    markerLead: "Mark a word ",
    markerWord: "like this",
    markerTail: " inside a sentence",
  },
};

const PLAYGROUND = { ko: "플레이그라운드", en: "Playground" } as const;

export const Overview = () => {
  const w = useWords(OVERVIEW);
  return (
  <Stack gap="3xl">
    <PageHeader
      group={useWords(PLAYGROUND)}
      name="Overview"
      description={w.description}
    />

    <Section id="sec-type" title="Type scale">
      <Text variant="caption" ink="secondary">{w.typeNote}</Text>
      <Stack gap="md">
        {TEXT_VARIANTS.map((v) => (
          <Fragment key={v}>
            <TypeRow variant={v} name={v} testid={v}>{v === "hero" ? "다람쥐 헌 쳇바퀴" : "다람쥐 헌 쳇바퀴 Aa 0123"}</TypeRow>
            {MONO_DEMO[v] ? <TypeRow variant={v} family="mono" name={`${v} · mono`} testid={`${v}-mono`}>{MONO_DEMO[v]}</TypeRow> : null}
          </Fragment>
        ))}
      </Stack>
    </Section>

    <Section id="sec-color" title="Color">
      <Spec label={w.fillLabel}>
        {SURFACE_FILLS.map((s) => (
          <Surface key={s} fill={s} border radius="md" padding="lg" data-testid={`swatch-paper-${s}`}
            minWidth="5rem">
            <Text variant="caption" as="span">{s}</Text>
          </Surface>
        ))}
      </Spec>
      <Spec label={w.accentLabel}>
        {STATUSES.map((a) => (
          <Inline key={a} gap="sm" align="center">
            <Dot status={a} size="md" data-testid={`dot-${a}`} />
            <Text variant="body" as="span" ink={a} data-testid={`ink-${a}`}>{a}</Text>
            <Badge accent={a}>{a}</Badge>
          </Inline>
        ))}
      </Spec>
    </Section>

    <Section id="sec-surface" title={w.surfaceTitle}>
      <Spec label={w.surfaceLabel}>
        <Surface fill="raised" padding="md" radius="md">
          <Text variant="caption" as="span">raised</Text>
        </Surface>
        <Surface fill="raised" border padding="md" radius="md" data-testid="surface-border">
          <Text variant="caption" as="span">raised + border</Text>
        </Surface>
        <Surface fill="sunken" padding="md" radius="md">
          <Text variant="caption" as="span">sunken</Text>
        </Surface>
        <Surface theme="inverse" fill="canvas" border padding="md" radius="md">
          <Text variant="caption" as="span">inverse</Text>
        </Surface>
      </Spec>
      <Spec label={w.radiusLabel(px(tokens.shape.radius.surface.sm), px(tokens.shape.radius.surface.md), px(tokens.shape.radius.surface.lg))} testid="spec-layout-radius">
        <Surface fill="raised" border radius="sm" padding="md" data-testid="radius-small"><Text variant="caption">{px(tokens.shape.radius.surface.sm)} · small</Text></Surface>
        <Surface fill="raised" border radius="md" padding="md" data-testid="radius-card"><Text variant="caption">{px(tokens.shape.radius.surface.md)} · card</Text></Surface>
        <Surface fill="raised" border radius="lg" padding="md" data-testid="radius-large"><Text variant="caption">{px(tokens.shape.radius.surface.lg)} · large</Text></Surface>
      </Spec>
    </Section>

    <Stack as="section" gap="lg" id="sec-atoms">
      <SectionHeading
        title="Atoms"
        description={w.atomsDescription}
      />
      <Boards />
    </Stack>

    <Section id="sec-together" title={w.togetherTitle}>
      <Spec label={w.alignLabel} testid="spec-align">
        <Box width="16rem">
          <Field placeholder={w.searchPlaceholder} aria-label={w.search} data-testid="align-field" />
        </Box>
        <Button data-testid="align-button">{w.run}</Button>
      </Spec>
      {CONTROL_SIZES.map((size) => (
        <Spec key={size} label={`size ${size} — ${SIZE_NAMES[size]} ${px(tokens.shape.control.height[size])} · radius ${px(tokens.shape.radius.control[size])}`} testid={`spec-size-${size}`}>
          <Box width="10rem">
            {size === "sm" ? <Field size={size} defaultValue="11.25" trailing="pt" aria-label={w.fieldOf(size)} /> : <Field size={size} placeholder="Field" aria-label={w.fieldOf(size)} />}
          </Box>
          <Box width="9rem">
            <Select size={size} aria-label={w.selectOf(size)}><Select.Option value="a">{size === "sm" ? w.serif : "Select"}</Select.Option></Select>
          </Box>
          <Button size={size}>Button</Button>
        </Spec>
      ))}
      <Spec
        label={<>base — radius {px(tokens.shape.radius.control.md)} · {w.baseLabel} <Computed value={tokens.shape.control.inset.button.md} /> · {w.valueLabel} <Computed value={tokens.shape.control.inset.input.md} /></>}
        testid="spec-control-base"
      >
        <Button variant="hairline" size="md" shape="rounded" data-testid="base-button">hairline</Button>
        <Box width="9rem"><Field size="md" placeholder="Field" aria-label="field base" data-testid="base-field" /></Box>
        <Box width="9rem"><Select size="md" aria-label={w.selectBase} data-testid="base-select"><Select.Option value="a">Select</Select.Option></Select></Box>
        <Box width="12rem"><Textarea size="md" placeholder="Textarea" aria-label="textarea base" data-testid="base-textarea" /></Box>
      </Spec>
      <Spec label={w.pillLabel} testid="spec-pill-row">
        <Box width="12rem">
          <Field shape="pill" placeholder={w.search} aria-label={w.search} data-testid="field-pill"
            leading={<SearchIcon size="caption" />} />
        </Box>
        <Box width="8rem">
          <Select shape="pill" aria-label={w.selectPill} data-testid="select-pill"><Select.Option value="a">{w.all}</Select.Option></Select>
        </Box>
        <Button shape="pill" data-testid="button-pill-row">{w.search}</Button>
      </Spec>
      <Spec label={w.marksLabel} testid="spec-marks">
        <Inline gap="lg" align="center">
          <Checkbox defaultChecked aria-label={w.checkboxOn} data-testid="mark-checkbox" />
          <Checkbox data-testid="mark-checkbox-off" aria-label={w.checkboxOff} />
          <Radio name="mark" defaultChecked aria-label={w.radioOn} data-testid="mark-radio" />
          <Radio name="mark-off" data-testid="mark-radio-off" aria-label={w.radioOff} />
          <Switch defaultChecked aria-label={w.switchOn} data-testid="mark-switch" />
          <InfoIcon aria-label={w.info} data-testid="mark-icon" />
          <Spinner data-testid="mark-spinner" />
          <Badge data-testid="mark-badge">{w.badge}</Badge>
          <Button size="sm" data-testid="mark-button">{w.button}</Button>
        </Inline>
      </Spec>
      <Spec label={w.adornmentsLabel}>
        <Box width="12rem">
          <Field placeholder={w.search} aria-label={w.adornSearch} leading={<SearchIcon size="caption" />} />
        </Box>
        <Box width="12rem">
          <Field defaultValue={w.clearable} aria-label={w.clearable} clearable data-testid="field-clearable" />
        </Box>
        <Box width="12rem">
          <Field type="password" showPasswordToggle defaultValue="secret" aria-label={w.password} data-testid="field-password" />
        </Box>
        <Box width="9rem">
          <Field numeric textAlign="end" placeholder="0" leading="$" aria-label={w.amountPrefix} />
        </Box>
        <Box width="9rem">
          <Field numeric textAlign="end" placeholder="0" trailing="kg" aria-label={w.weightSuffix} />
        </Box>
      </Spec>
      <Spec label={w.recessedLabel}>
        <Box width="22rem">
          <Field
            type="search"
            fill="sunken"
            clearable
            placeholder={w.taskSearch}
            aria-label={w.taskSearchLabel}
            leading={<SearchIcon size="body" aria-hidden />}
            trailing={<Surface as="kbd" fill="raised" border radius="sm" paddingX="xs"><Text variant="caption">⌘ K</Text></Surface>}
          />
        </Box>
      </Spec>
      <Spec label={w.labelFieldLabel}>
        <Stack gap="xs" width="16rem">
          <Label htmlFor="playground-name">{w.name}</Label>
          <Field id="playground-name" placeholder={w.input} data-testid="formfield-field" />
          <Text variant="caption" ink="secondary">{w.noSpaces}</Text>
        </Stack>
        <Stack gap="xs" width="16rem">
          <Label htmlFor="playground-amount">{w.amount}</Label>
          <Field id="playground-amount" numeric textAlign="end" status="error" placeholder="0" />
          <Text variant="caption" ink="error">{w.digitsOnly}</Text>
        </Stack>
      </Spec>
      <Spec label={w.fullWidthLabel}>
        <Box width="20rem">
          <Button fullWidth data-testid="btn-fullwidth">{w.fullWidth}</Button>
        </Box>
      </Spec>
    </Section>

    <Section id="sec-other" title={w.otherTitle}>
      <Spec label={w.linkLabel}>
        <Link href="#" onClick={(event) => event.preventDefault()} data-testid="link">{w.link}</Link>
        <Divider orientation="vertical" />
        <InfoIcon aria-label={w.info} data-testid="icon" />
      </Spec>
      <Spec label="Marker">
        <Text variant="body">{w.markerLead}<Marker>{w.markerWord}</Marker>{w.markerTail}</Text>
      </Spec>
    </Section>
  </Stack>
  );
};
