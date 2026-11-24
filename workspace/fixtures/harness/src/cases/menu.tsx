import { Button, Icon, Menu, Text } from "@studio-baeks/paper-ui";
import { useState } from "react";

const FILE = <Icon><path d="M7 3h7l4 4v14H7z" /></Icon>;

export const MenuCase = () => {
  const [last, setLast] = useState("none");
  const [notify, setNotify] = useState(false);
  return (
    <main style={{ padding: 16, display: "grid", gap: 24, justifyItems: "start" }}>
      <Button data-testid="before">Before</Button>
      <Menu>
        <Button as={Menu.Trigger} data-testid="trigger">Actions</Button>
        <Menu.Content data-testid="list">
          <Menu.Heading>File</Menu.Heading>
          <Menu.Item icon={FILE} onSelect={() => setLast("rename")}>Rename</Menu.Item>
          <Menu.Item disabled>Archive</Menu.Item>
          <Menu.Item hint="Del" danger onSelect={() => setLast("delete")}>Delete</Menu.Item>
          <Menu.Divider />
          <Menu.CheckItem checked={notify} onCheckedChange={setNotify}>Notifications</Menu.CheckItem>
          <Menu.Item onSelect={() => setLast("rotate")}>Rotate</Menu.Item>
          <Menu.Item onSelect={() => setLast("long")}>A very long action name that has to be shortened to fit a narrow window without leaving the screen</Menu.Item>
        </Menu.Content>
      </Menu>
      <Button data-testid="after">After</Button>
      <Text data-testid="state">{`last=${last} notify=${notify}`}</Text>
    </main>
  );
};
