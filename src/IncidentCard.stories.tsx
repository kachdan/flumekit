import preview from "../.storybook/preview";
import { IncidentCard } from "./IncidentCard";

const meta = preview.meta({
  title: "Components/Incident card",
  component: IncidentCard,
  args: { id: "INC-111", title: "Credential stuffing on VPN gateway", severity: "critical", scope: "1 gateway · 212 accounts", owner: "Dana Reyes", when: "Opened 22 min ago", href: "#" },
  parameters: { docs: { description: { component: [
    "**Why it exists.** One incident on the board: how bad, what, how wide, who owns it, how long.",
    "",
    "**When to use.** Incident boards and overview panels.",
    "",
    "**When not to use.** For long lists, use Table rows.",
    "",
    "**Rules it follows.** Flat container, corner 12. The whole card is one link through the title. Resolved cards lose their surface and mute the title so open work stands out. Data in examples is made up.",
  ].join("\n") } } },
});

export const Open = meta.story({});
export const Resolved = meta.story({ args: { resolved: true, when: "Closed Monday" } });
