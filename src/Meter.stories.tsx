import preview from "../.storybook/preview";
import { Meter } from "./Meter";

const meta = preview.meta({
  title: "Components/Meter",
  component: Meter,
  args: { value: 58, label: "Risk score" },
  parameters: { docs: { description: { component: [
    "**Why it exists.** To show a score from 0 to 100 and how close it is to trouble.",
    "",
    "**When to use.** Risk scores, health, capacity.",
    "",
    "**When not to use.** For progress over time, use a progress bar. For a value with no scale, just write the number.",
    "",
    "**Rules it follows.** The flow gradient belongs to the scale, not the bar: green to 40, amber to 70, red above, lighter on the left. The number always shows. Never a glow. Goes flat under high contrast.",
  ].join("\n") } } },
});

export const Low = meta.story({ args: { value: 12 } });
export const Medium = meta.story({});
export const High = meta.story({ args: { value: 98 } });
export const Column = meta.story({
  name: "In a column",
  render: () => <div style={{ display: "grid", gap: 16 }}>{[98, 71, 58, 33, 12].map((v) => <Meter key={v} value={v} label={`Risk score ${v}`} />)}</div>,
});
