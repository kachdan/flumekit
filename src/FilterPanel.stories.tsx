import { useState } from "react";
import preview from "../.storybook/preview";
import { FilterPanel } from "./FilterPanel";
import { Badge } from "./Badge";

function Demo() {
  const [sel, setSel] = useState<Record<string, string[]>>({ severity: ["critical"], status: [] });
  return <div style={{ width: 200 }}><FilterPanel label="Filter alerts" selected={sel} onChange={setSel} groups={[
    { id: "severity", label: "Severity", options: [
      { value: "critical", label: <Badge severity="critical" />, name: "Critical", count: 2 },
      { value: "high", label: <Badge severity="high" />, name: "High", count: 3 },
      { value: "medium", label: <Badge severity="medium" />, name: "Medium", count: 3 },
      { value: "low", label: <Badge severity="low" />, name: "Low", count: 4 }] },
    { id: "status", label: "Status", options: [
      { value: "open", label: "Open", count: 8 }, { value: "investigating", label: "Investigating", count: 2 }, { value: "closed", label: "Closed by rule", count: 0 }] },
  ]} /></div>;
}

const meta = preview.meta({
  title: "Components/Filter panel",
  component: FilterPanel,
  parameters: { docs: { description: { component: [
    "**Why it exists.** To show the shape of the data before anyone filters it. Each option says how many items it matches.",
    "",
    "**When to use.** Beside a table with more than a screen of rows and 2 or 3 fields people filter by.",
    "",
    "**When not to use.** One quick switch between views, use Tabs. Under 10 rows, no filters at all.",
    "",
    "**Rules it follows.** Built from Checkbox and Badge. Counts use tabular numbers and update with every pick, so a count is what you'd get if you ticked it. An option with 0 goes muted but stays, so the list never jumps. 8 between controls.",
  ].join("\n") } } },
});
export const Default = meta.story({ render: () => <Demo /> });
