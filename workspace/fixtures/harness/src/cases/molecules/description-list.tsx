import { Box, DescriptionList, Stack } from "@studio-baeks/paper-ui";

const LONG = "3f9a62c1-7be4-4c10-9d15-0a2b8e4cf7d1-quarterly-summary-third-revision-reviewed";

export default {
  name: "DescriptionList",
  Sample: () => (
    <DescriptionList>
      <DescriptionList.Item label="Name">Sample</DescriptionList.Item>
    </DescriptionList>
  ),
  Case: () => (
    <Stack gap="xl" padding="lg" maxWidth="measure.md">
      <DescriptionList data-testid="description-rows" labelWidth="md">
        <DescriptionList.Item label="Name" data-testid="description-row">Quarterly report</DescriptionList.Item>
        <DescriptionList.Item label="이름" data-testid="description-row" mono numeric>0042</DescriptionList.Item>
        <DescriptionList.Item label="Owner" data-testid="description-row">Jaewon Baek</DescriptionList.Item>
        <DescriptionList.Item label="담당" data-testid="description-row">백재원</DescriptionList.Item>
      </DescriptionList>
      <DescriptionList data-testid="description-plain" dividers={false}>
        <DescriptionList.Item label="Name">Quarterly report</DescriptionList.Item>
        <DescriptionList.Item label="Owner">Jaewon Baek</DescriptionList.Item>
      </DescriptionList>
      <DescriptionList layout="grid" min="lg" data-testid="description-grid">
        <DescriptionList.Item label="Name" data-testid="description-cell">Quarterly report</DescriptionList.Item>
        <DescriptionList.Item label="이름" data-testid="description-cell">분기 보고서</DescriptionList.Item>
        <DescriptionList.Item label="Owner" data-testid="description-cell">Jaewon Baek</DescriptionList.Item>
      </DescriptionList>
      <Box width={240} maxWidth="full" data-testid="description-narrow">
        <DescriptionList data-testid="description-truncated">
          <DescriptionList.Item label="Identifier" mono truncate data-testid="description-long">{LONG}</DescriptionList.Item>
          <DescriptionList.Item label="Name">Quarterly report</DescriptionList.Item>
        </DescriptionList>
      </Box>
    </Stack>
  ),
};
