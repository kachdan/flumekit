import preview from "../.storybook/preview";
import { Avatar } from "./Avatar";

const meta = preview.meta({
  title: "Components/Avatar",
  component: Avatar,
  args: { name: "Dana Reyes", size: 32 },
  parameters: { docs: { description: { component: [
    "**Why it exists.** To show a person fast, by initials.",
    "",
    "**When to use.** 24 in cards, 32 in tables, 48 in profile headers.",
    "",
    "**When not to use.** As the only label. Write the name next to it, and set decorative when you do.",
    "",
    "**Rules it follows.** Pill corner, soft violet tint, medium weight initials. Names in examples are made up.",
  ].join("\n") } } },
});

export const Size32 = meta.story({ name: "32" });
export const Size24 = meta.story({ name: "24", args: { size: 24 } });
export const Size48 = meta.story({ name: "48", args: { size: 48 } });
