import preview from "../.storybook/preview";
import { Button } from "./Button";
import { TextField } from "./TextField";

const meta = preview.meta({
  title: "Components/Text field",
  component: TextField,
  args: { label: "Email", placeholder: "name@example.com", hint: "Used for sign in only.", size: "md" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
  parameters: {
    docs: {
      description: {
        component: [
          "**Why it exists.** Label, field, hint and error come as one piece, so screen readers always connect them and nobody has to wire it by hand.",
          "",
          "**When to use.** Short, single line answers: names, emails, numbers.",
          "",
          "**When not to use.** Not for long text, use a text area. Not for picking from a known list, use a select or radio group. Never use the placeholder as the label.",
          "",
          "**Rules it follows.** Same 3 heights as Button so they line up in a row. 8 from label to field, 4 from field to hint. 1px edge that passes 3 to 1, 2px only when something changed: focus or error. 16px text at medium size so phones don't zoom in.",
          "",
          "**Voice.** Fields are required by default, so only the exceptions say (optional). Errors say what happened and how to fix it, and carry an icon so red is never the only signal.",
        ].join("\n"),
      },
    },
  },
});

export const Default = meta.story({});
export const Filled = meta.story({ args: { defaultValue: "dan@kachdan.com" } });
export const WithError = meta.story({
  name: "Error",
  args: { defaultValue: "dan@", hint: undefined, error: "Enter an email address like name@example.com." },
});
export const Optional = meta.story({ args: { label: "Company", optional: true, placeholder: "Acme Inc.", hint: undefined } });
export const Disabled = meta.story({ args: { disabled: true } });

export const Sizes = meta.story({
  render: (args) => (
    <div style={{ display: "grid", gap: 24 }}>
      <TextField {...args} size="sm" label="Small" />
      <TextField {...args} size="md" label="Medium" />
      <TextField {...args} size="lg" label="Large" />
    </div>
  ),
});

export const WithButton = meta.story({
  name: "Lined up with a button",
  decorators: [(Story) => <div style={{ maxWidth: 480 }}><Story /></div>],
  render: () => (
    <form style={{ display: "flex", gap: 8, alignItems: "flex-end" }} onSubmit={(e) => e.preventDefault()}>
      <div style={{ flex: 1 }}><TextField label="Email" placeholder="name@example.com" /></div>
      <Button type="submit">Subscribe</Button>
    </form>
  ),
  parameters: { docs: { description: { story: "Same heights, so the button and the field line up without extra work." } } },
});
