import { Avatar, IconButton, Icon, Inline, Stack } from "@studio-baeks/paper-ui";
import { ACCENTS, CONTROL_SIZES } from "@studio-baeks/paper-ui/tokens";

const PICTURE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3E%3Cpath d='M0 0h8v8H0z'/%3E%3C/svg%3E";
const PEOPLE = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Mary Jackson", "Katherine Johnson", "Tim Berners"];

export default {
  name: "Avatar",
  Sample: () => <Avatar name="Ada Lovelace" />,
  Case: () => (
    <Stack gap="md" padding="lg">
      <Inline gap="sm" align="center">
        {CONTROL_SIZES.map((size) => (
          <Avatar key={size} name="Ada Lovelace" size={size} data-testid={`avatar-${size}`} />
        ))}
      </Inline>
      <Inline gap="sm" align="center">
        {CONTROL_SIZES.map((size) => (
          <IconButton key={size} size={size} variant="hairline" aria-label={`icon ${size}`} data-testid={`icon-${size}`}>
            <Icon><path d="M5 12h14" /></Icon>
          </IconButton>
        ))}
      </Inline>
      <Inline gap="sm" align="center">
        <Avatar name="Cher" data-testid="avatar-single" />
        <Avatar name="백재원" data-testid="avatar-korean" />
        <Avatar name="Ada Lovelace" decorative data-testid="avatar-decorative" />
        <Avatar name="Pictured" src={PICTURE} data-testid="avatar-image" />
        <Avatar name="Broken" src="/missing-avatar.png" data-testid="avatar-broken" />
      </Inline>
      <Inline gap="sm" align="center">
        {ACCENTS.map((accent) => (
          <Avatar key={accent} name="Ada Lovelace" accent={accent} data-testid={`avatar-accent-${accent}`} />
        ))}
      </Inline>
      <Avatar.Group label="Reviewers" data-testid="avatar-group">
        {PEOPLE.map((name) => (
          <Avatar key={name} name={name} />
        ))}
      </Avatar.Group>
    </Stack>
  ),
};
