import { Box, Button, Stack, Text } from "@studio-baeks/paper-ui";

import { useWords } from "./locale";

const WORDS = {
  ko: { title: "페이지를 불러오지 못했습니다.", hint: "네트워크가 끊겼거나 사이트가 새로 배포되었을 수 있습니다. 다시 불러오면 대개 해결됩니다.", reload: "다시 불러오기" },
  en: { title: "This page could not be loaded.", hint: "The network may have dropped, or the site may have been redeployed. Reloading usually fixes it.", reload: "Reload" },
} as const;

export const RouteError = () => {
  const t = useWords(WORDS);
  return (
    <Box as="section" role="alert" paddingX="xl" paddingY="xl">
      <Stack gap="md" align="start">
        <Text variant="heading" as="h1">{t.title}</Text>
        <Text variant="body" ink="secondary">{t.hint}</Text>
        <Button shape="pill" onClick={() => window.location.reload()}>{t.reload}</Button>
      </Stack>
    </Box>
  );
};
