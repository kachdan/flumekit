import preview from "../.storybook/preview";
import { StatCard } from "./StatCard";

const meta = preview.meta({
  title: "Components/Stat card",
  component: StatCard,
  args: { label: "Open incidents", value: 4, detail: "2 opened today", tone: "neutral" },
  parameters: { docs: { description: { component: [
    "**Why it exists.** One number that matters, readable from across the room.",
    "",
    "**When to use.** A row of 3 to 5 at the top of an overview.",
    "",
    "**When not to use.** For a trend, use a chart. For many numbers, use a table.",
    "",
    "**Rules it follows.** Flat container, corner 12, 1px edge. Number in h2 with tabular figures. Data in examples is made up.",
  ].join("\n") } } },
});

export const Default = meta.story({});
export const Danger = meta.story({ args: { label: "Need you now", value: 7, detail: "Up 3 since this morning", tone: "danger" } });
export const Success = meta.story({ args: { label: "Devices healthy", value: "98%", detail: "Up 2 this week", tone: "success" } });
