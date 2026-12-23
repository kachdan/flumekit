import preview from "../.storybook/preview";
import { Checkbox } from "./Checkbox";

const meta = preview.meta({
  title: "Components/Checkbox",
  component: Checkbox,
  args: { label: "Notify me about Critical alerts", description: "Sent to your phone, day or night." },
  parameters: {
    docs: {
      description: {
        component: [
          "**Why it exists.** To pick any number of options, or select rows in a table.",
          "",
          "**When to use.** Settings that save with a button, consent, and row selection. A select all box shows the dash when only some rows are picked.",
          "",
          "**When not to use.** For an instant on or off setting, use a switch. For one choice out of several, use a radio group.",
          "",
          "**Rules it follows.** 16px box, mark corner 2, a 1px edge that passes 3 to 1, check drawn at 2px with round ends. Error is a 2px red edge plus a message. With a label, the whole row is the click target, at least 44px tall. Flat, it never glows.",
        ].join("\n"),
      },
    },
  },
});

export const Unchecked = meta.story({});
export const Checked = meta.story({ args: { defaultChecked: true } });
export const Indeterminate = meta.story({ args: { label: "Select all", description: undefined, indeterminate: true } });
export const WithError = meta.story({ name: "Error", args: { description: undefined, error: "Choose at least one way to be told." } });
export const Disabled = meta.story({ args: { disabled: true, defaultChecked: true } });
export const InATable = meta.story({
  name: "In a table row",
  render: () => (
    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
      <Checkbox aria-label="Select Credential stuffing on VPN gateway" defaultChecked />
      <span>Credential stuffing on VPN gateway</span>
    </div>
  ),
  parameters: { docs: { description: { story: "No visible label in a row, so it gets an aria-label naming the row." } } },
});
