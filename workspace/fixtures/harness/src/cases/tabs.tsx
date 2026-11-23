import { Icon, Tabs, Text } from "@studio-baeks/paper-ui";
import { useState } from "react";

const sections = (name: string) => (
  <>
    <Tabs.List aria-label={name} data-testid={`${name}-list`}>
      <Tabs.Tab value="overview" icon={<Icon><path d="M4 11 12 4l8 7v9H4z" /></Icon>}>Overview</Tabs.Tab>
      <Tabs.Tab value="files" count={12}>Files</Tabs.Tab>
      <Tabs.Tab value="history" disabled>History</Tabs.Tab>
      <Tabs.Tab value="settings">Settings</Tabs.Tab>
    </Tabs.List>
    <Tabs.Panel value="overview"><Text>Overview panel</Text></Tabs.Panel>
    <Tabs.Panel value="files"><Text>Files panel</Text></Tabs.Panel>
    <Tabs.Panel value="history"><Text>History panel</Text></Tabs.Panel>
    <Tabs.Panel value="settings"><Text>Settings panel</Text></Tabs.Panel>
  </>
);

export const TabsCase = () => {
  const [changes, setChanges] = useState<string[]>([]);
  const [controlled, setControlled] = useState("files");
  return (
    <main style={{ padding: 16, width: 520 }}>
      <Tabs defaultValue="overview" data-testid="underline" onValueChange={(value) => setChanges((all) => [...all, value])}>{sections("underline")}</Tabs>
      <Text data-testid="changes">{changes.join(",")}</Text>
      <hr />
      <Tabs defaultValue="overview" variant="pill" data-testid="pill">{sections("pill")}</Tabs>
      <hr />
      <Tabs defaultValue="overview" activation="manual" data-testid="manual">{sections("manual")}</Tabs>
      <hr />
      <div dir="rtl">
        <Tabs defaultValue="overview" data-testid="rtl">{sections("rtl")}</Tabs>
      </div>
      <hr />
      <Tabs value={controlled} onValueChange={setControlled} data-testid="controlled">{sections("controlled")}</Tabs>
      <Text data-testid="controlled-value">{controlled}</Text>
      <hr />
      <button type="button" data-testid="before">before</button>
      <Tabs defaultValue="overview" size="sm" data-testid="focus">{sections("focus")}</Tabs>
    </main>
  );
};
