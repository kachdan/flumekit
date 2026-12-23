import preview from "../.storybook/preview";
import { HealthStrip } from "./HealthStrip";

const meta = preview.meta({
  title: "Components/Health strip",
  component: HealthStrip,
  args: { start: "24 h ago", end: "Now", summary: "2 outages and 1 warning in the last 24 hours.",
    marks: [{ at: 0.22, label: "Outage at 4:10" }, { at: 0.58, label: "Slow responses at 13:50", tone: "warning" }, { at: 0.86, label: "Outage at 20:40" }] },
  parameters: { docs: { description: { component: [
    "**Why it exists.** To read a whole window of time in one glance, with no legend.",
    "",
    "**When to use.** Under a chart or at the top of an overview, where people ask how the day went.",
    "",
    "**When not to use.** When the exact values matter, use a chart.",
    "",
    "**Rules it follows.** Calm green the whole way, color only where something went wrong: red broke, amber worth a look. The summary is written out under it and read by screen readers, so color is never the only signal.",
  ].join("\n") } } },
  decorators: [(S) => <div style={{ width: 560 }}><S /></div>],
});
export const Default = meta.story({});
export const Quiet = meta.story({ args: { summary: "Nothing broke in the last 24 hours.", marks: [] } });
