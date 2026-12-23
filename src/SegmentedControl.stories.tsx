import { useState } from "react";
import preview from "../.storybook/preview";
import { SegmentedControl } from "./SegmentedControl";

function Demo() {
  const [v, setV] = useState("1d");
  return <SegmentedControl label="Time range" value={v} onChange={setV} options={[
    { value: "1h", label: "1h", ariaLabel: "Last hour" }, { value: "1d", label: "1D", ariaLabel: "Last 24 hours" },
    { value: "1w", label: "1W", ariaLabel: "Last 7 days" }, { value: "1m", label: "1M", ariaLabel: "Last 30 days" }]} />;
}

const meta = preview.meta({
  title: "Components/Segmented control",
  component: SegmentedControl,
  parameters: { docs: { description: { component: [
    "**Why it exists.** To pick one of a few short options with all of them in view, like a time range.",
    "",
    "**When to use.** 2 to 5 options with short labels, that change what's on screen right away.",
    "",
    "**When not to use.** More than 5 options, use a select. Switching between views of a list, use Tabs.",
    "",
    "**Rules it follows.** A radio group underneath, so arrow keys move the choice and screen readers hear the full name, like Last 24 hours. The picked one sits on the surface color with a 1px edge. Flat, no glow.",
  ].join("\n") } } },
});
export const TimeRange = meta.story({ name: "Time range", render: () => <Demo /> });
