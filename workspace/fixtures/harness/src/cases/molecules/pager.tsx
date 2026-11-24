import { Box, PaperProvider, Pager, Stack } from "@studio-baeks/paper-ui";
import { useState } from "react";

const Controlled = () => {
  const [page, setPage] = useState(1);
  return (
    <>
      <Pager pages={40} page={page} onPageChange={setPage} data-testid="pager-controlled" />
      <output data-testid="pager-page">{page}</output>
    </>
  );
};

export default {
  name: "Pager",
  Sample: () => <Pager pages={3} />,
  Case: () => (
    <PaperProvider locale="en">
      <Stack gap="md" padding="lg" maxWidth="measure.md">
        <Controlled />
        <Pager pages={40} linkProps={(n) => ({ href: `#page-${n}` })} label="Links" data-testid="pager-links" />
        <Pager pages={5} defaultPage={2} label="Short" data-testid="pager-short" />
        <PaperProvider locale="ko">
          <Pager pages={12} defaultPage={6} data-testid="pager-ko" />
        </PaperProvider>
        <div dir="rtl">
          <Pager pages={40} defaultPage={20} label="Mirrored" data-testid="pager-rtl" />
        </div>
        <Box width={360} maxWidth="full" data-testid="pager-narrow">
          <Pager pages={40} defaultPage={20} siblings={0} label="Narrow" />
        </Box>
      </Stack>
    </PaperProvider>
  ),
};
