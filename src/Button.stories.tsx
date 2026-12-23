import preview from "../.storybook/preview";
import { Button } from "./Button";

const meta = preview.meta({
  title: "Components/Button",
  component: Button,
  args: { children: "Save changes", variant: "primary", size: "md", disabled: false },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "danger", "secondary", "ghost"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  parameters: {
    docs: {
      description: {
        component: [
          "**Why it exists.** One button with 4 weights, so every action on a screen has a clear rank.",
          "",
          "**When to use.** Primary for the one main action on a screen. Danger for actions that delete or can't be undone. Secondary for the other choices. Ghost for low emphasis actions in toolbars and tables.",
          "",
          "**When not to use.** Not for going to another page, use a link. Never 2 primary buttons side by side. Danger is never the default choice in a dialog.",
          "",
          "**Rules it follows.** 6px corners, heights 32, 40, 48 shared with the text field, one violet focus ring. The primary button is the only lit surface in FlumeKit, lighter on top, and pressing flips the light. Danger is flat on purpose, so Delete never looks more inviting than the safe choice.",
          "",
          "**Labels.** Sentence case, start with a verb: Save changes, Delete project.",
        ].join("\n"),
      },
    },
  },
});

export const Primary = meta.story({});
export const Danger = meta.story({ args: { variant: "danger", children: "Delete project" } });
export const Secondary = meta.story({ args: { variant: "secondary", children: "Cancel" } });
export const Ghost = meta.story({ args: { variant: "ghost", children: "Add filter" } });

export const Sizes = meta.story({
  render: (args) => (
    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
      <Button {...args} size="sm">Small</Button>
      <Button {...args} size="md">Medium</Button>
      <Button {...args} size="lg">Large</Button>
    </div>
  ),
});

export const DialogActions = meta.story({
  name: "In a dialog",
  render: () => (
    <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", maxWidth: 400 }}>
      <Button variant="secondary">Cancel</Button>
      <Button variant="danger">Delete project</Button>
    </div>
  ),
  parameters: { docs: { description: { story: "Cancel comes first and is the safe choice. Delete names exactly what will happen." } } },
});

export const Disabled = meta.story({ args: { disabled: true } });
