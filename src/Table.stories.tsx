import preview from "../.storybook/preview";
import { Table, TableRow } from "./Table";
import { Badge } from "./Badge";
import { Status } from "./Status";
import { Meter } from "./Meter";

const meta = preview.meta({
  title: "Components/Table",
  component: Table,
  parameters: { docs: { description: { component: [
    "**Why it exists.** One rhythm for every list of records.",
    "",
    "**When to use.** Alerts, devices, people. Compose cells with Badge, Status, Meter, Avatar and Checkbox.",
    "",
    "**When not to use.** For 3 or fewer items, use cards.",
    "",
    "**Rules it follows.** 36 header, 44 rows, 16 padding, a 1px line between rows. Hover is a flat tint. Selected is the soft violet wash plus a 2px bar. Quiet rows mute their text so urgent rows stand out.",
  ].join("\n") } } },
});

export const States = meta.story({
  render: () => (
    <Table caption="Alerts">
      <thead><tr><th scope="col">Alert</th><th scope="col">Severity</th><th scope="col">Device</th><th scope="col">Risk</th><th scope="col">Status</th></tr></thead>
      <tbody>
        <TableRow><td>Credential stuffing on VPN gateway</td><td><Badge severity="critical" /></td><td className="fk-mono">vpn-gw-01</td><td><Meter value={98} label="Risk score" /></td><td><Status tone="active">Investigating</Status></td></TableRow>
        <TableRow state="selected"><td>New admin added outside change window</td><td><Badge severity="high" /></td><td className="fk-mono">dc-02</td><td><Meter value={71} label="Risk score" /></td><td><Status>Open</Status></td></TableRow>
        <TableRow><td>Unsigned driver loaded</td><td><Badge severity="medium" /></td><td className="fk-mono">lt-0457</td><td><Meter value={44} label="Risk score" /></td><td><Status tone="danger" filled>Isolated</Status></td></TableRow>
        <TableRow state="quiet"><td>Port scan from approved scanner</td><td><Badge severity="low" /></td><td className="fk-mono">scan-01</td><td><Meter value={8} label="Risk score" /></td><td><Status tone="muted">Closed by rule</Status></td></TableRow>
      </tbody>
    </Table>
  ),
});
