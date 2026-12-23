import preview from "../.storybook/preview";
import { NavItem } from "./NavItem";

const Icon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
);

const meta = preview.meta({
  title: "Components/Nav item",
  component: NavItem,
  args: { href: "#", icon: <Icon />, children: "Alerts" },
  parameters: { docs: { description: { component: [
    "**Why it exists.** One link in the side navigation.",
    "",
    "**When to use.** Moving between pages of the product.",
    "",
    "**When not to use.** For views of the same data, use Tabs.",
    "",
    "**Rules it follows.** The current page gets the soft violet wash, fading right, and aria-current. Hover is a flat tint. Under high contrast the wash becomes a flat tint plus a 2px edge.",
  ].join("\n") } } },
  decorators: [(S) => <nav aria-label="Main" style={{ width: 220 }}><S /></nav>],
});

export const Default = meta.story({});
export const Current = meta.story({ args: { current: true } });
export const WithCount = meta.story({ name: "With count", args: { count: 7 } });
