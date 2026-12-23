import preview from "../.storybook/preview";
import { StepHealth } from "./StepHealth";

const meta = preview.meta({
  title: "Components/Step health",
  component: StepHealth,
  args: { label: "Alert steps this week", steps: [
    { label: "Detect", value: 100, detail: "9,840 events seen" }, { label: "Group", value: 98, detail: "612 alerts" },
    { label: "Triage", value: 81, detail: "Median 18 min" }, { label: "Contain", value: 64, detail: "1 incident still open" }] },
  parameters: { docs: { description: { component: [
    "**Why it exists.** To show where a process slows down, one step at a time.",
    "",
    "**When to use.** A fixed path that work goes through, like detect, group, triage, contain.",
    "",
    "**When not to use.** Steps that run in parallel, or a single number, use a stat card.",
    "",
    "**Rules it follows.** Flat bars. Green at 90 and up, amber from 75, red below, and the number is always written next to it. Steps stack on a phone.",
  ].join("\n") } } },
  decorators: [(S) => <div style={{ width: 720 }}><S /></div>],
});
export const Default = meta.story({});
