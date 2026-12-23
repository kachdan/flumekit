import preview from "../.storybook/preview";
import { Switch } from "./Switch";

const meta = preview.meta({
  title: "Components/Switch",
  component: Switch,
  args: { label: "Quiet known scanners", description: "Alerts from approved scanners skip the queue." },
  parameters: { docs: { description: { component: [
    "**Why it exists.** For settings that take effect right away.",
    "",
    "**When to use.** On or off rules with no Save button.",
    "",
    "**When not to use.** When changes wait for Save, use a Checkbox.",
    "",
    "**Rules it follows.** 36 by 20, pill corner, primary violet when on. The whole row is the click target, at least 44px tall. Flat, it never glows. Motion turns off with reduced motion.",
  ].join("\n") } } },
});

export const Off = meta.story({});
export const On = meta.story({ args: { defaultChecked: true } });
export const Disabled = meta.story({ args: { disabled: true, defaultChecked: true } });
