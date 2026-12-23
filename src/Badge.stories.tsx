import preview from "../.storybook/preview";
import { Badge } from "./Badge";

const meta = preview.meta({
  title: "Components/Badge",
  component: Badge,
  args: { severity: "critical" },
  parameters: { docs: { description: { component: [
    "**Why it exists.** To say how bad something is, at a glance, in a row or on a card.",
    "",
    "**When to use.** Severity only: Critical, High, Medium, Low.",
    "",
    "**When not to use.** For where something stands, like Open or Resolved, use Status. Badge is a filled pill and Status is a ring plus a word, so the two are never confused.",
    "",
    "**Rules it follows.** Pill corner, caption type, soft status tint behind the matching text color. The word always shows, so color is never the only signal. Flat, it never glows.",
  ].join("\n") } } },
});

export const Critical = meta.story({});
export const High = meta.story({ args: { severity: "high" } });
export const Medium = meta.story({ args: { severity: "medium" } });
export const Low = meta.story({ args: { severity: "low" } });
export const All = meta.story({
  render: () => <div style={{ display: "flex", gap: 12 }}><Badge severity="critical" /><Badge severity="high" /><Badge severity="medium" /><Badge severity="low" /></div>,
});
