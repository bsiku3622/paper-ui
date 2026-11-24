import { Link as RouterLink } from "react-router-dom";

import { Button, Inline, Stack, Text } from "@studio-baeks/paper-ui";

import { useWords } from "./locale";

export const NOT_FOUND_TITLE = { ko: "404 페이지를 찾을 수 없습니다", en: "404 Page not found" } as const;

const WORDS = {
  ko: { status: "404", title: "페이지를 찾을 수 없습니다", hint: "주소가 바뀌었거나 잘못 입력되었을 수 있습니다. 문서나 플레이그라운드에서 찾아보세요.", docs: "문서 읽기", playground: "플레이그라운드 살펴보기" },
  en: { status: "404", title: "Page not found", hint: "The address may have changed or been mistyped. Try the docs or the Playground.", docs: "Read the docs", playground: "Explore the Playground" },
} as const;

export const NotFound = () => {
  const t = useWords(WORDS);
  return (
    <Stack gap="lg" align="start" paddingY="xl" data-testid="not-found">
      <Stack gap="sm">
        <Text variant="caption" ink="tertiary">{t.status}</Text>
        <Text as="h1" variant="display" strong>{t.title}</Text>
        <Text variant="lead" ink="secondary" as="p">{t.hint}</Text>
      </Stack>
      <Inline gap="sm" wrap>
        <Button as={RouterLink} to="/docs" shape="pill">{t.docs}</Button>
        <Button as={RouterLink} to="/playground" variant="hairline" shape="pill">{t.playground}</Button>
      </Inline>
    </Stack>
  );
};
