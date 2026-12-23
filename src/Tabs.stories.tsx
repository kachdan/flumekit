import { useState } from "react";
import preview from "../.storybook/preview";
import { Tabs } from "./Tabs";

const items = [
  { id: "now", label: "Need you now", count: 7 },
  { id: "look", label: "Worth a look", count: 24 },
  { id: "quiet", label: "Quiet", count: 97 },
  { id: "all", label: "All", count: 128 },
];

function Demo() {
  const [v, setV] = useState("now");
  return <Tabs items={items} value={v} onChange={setV} label="Alert views" />;
}

const meta = preview.meta({
  title: "Components/Tabs",
  component: Tabs,
  parameters: { docs: { description: { component: [
    "**Why it exists.** To switch between views of the same data.",
    "",
    "**When to use.** Filters a person flips between often, with live counts.",
    "",
    "**When not to use.** To move between pages, use the side navigation.",
    "",
    "**Rules it follows.** The active tab gets a 2px violet underline, since 2px means something changed. Counts sit in a soft pill. Arrow keys, Home and End move between tabs.",
  ].join("\n") } } },
});

export const WithCounts = meta.story({ name: "With counts", render: () => <Demo /> });
