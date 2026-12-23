import preview from "../.storybook/preview";
import { Status } from "./Status";

const meta = preview.meta({
  title: "Components/Status",
  component: Status,
  args: { tone: "default", children: "Open" },
  parameters: { docs: { description: { component: [
    "**Why it exists.** To say where something stands: Open, Investigating, Isolated, Healthy.",
    "",
    "**When to use.** In tables and headers, next to the thing it describes.",
    "",
    "**When not to use.** For how bad something is, use Badge.",
    "",
    "**Rules it follows.** A ring plus a word in the label style. Filled only for a state that took action, like Isolated. Status text colors pass 4.5 to 1 on surface in both modes.",
  ].join("\n") } } },
});

export const Open = meta.story({});
export const Investigating = meta.story({ args: { tone: "active", children: "Investigating" } });
export const AtRisk = meta.story({ name: "At risk", args: { tone: "warning", children: "At risk" } });
export const Isolated = meta.story({ args: { tone: "danger", filled: true, children: "Isolated" } });
export const Healthy = meta.story({ args: { tone: "success", children: "Healthy" } });
export const Muted = meta.story({ name: "Closed by rule", args: { tone: "muted", children: "Closed by rule" } });
