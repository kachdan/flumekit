import { useState } from "react";
import { Monitor, Shield } from "lucide-react";
import { Button, Meter, Status, Table, TableRow, Tabs } from "../../../src";
import { devices, statusTone } from "../data";

const views = [
  { id: "all", label: "All", count: 412 },
  { id: "risk", label: "At risk", count: 23 },
  { id: "isolated", label: "Isolated", count: 3 },
  { id: "unseen", label: "Not seen in 7 days", count: 9 },
];
const keep: Record<string, (s: string) => boolean> = {
  all: () => true, risk: (s) => s === "At risk", isolated: (s) => s === "Isolated", unseen: (s) => s === "Not seen",
};

export function Devices() {
  const [view, setView] = useState("all");
  const rows = devices.filter((d) => keep[view](d.status));
  return (
    <div className="op-stack">
      <div className="op-row">
        <Tabs label="Device views" value={view} onChange={setView} panelIdPrefix="op-dev" items={views} />
        <span className="op-push" />
        <Button variant="secondary" size="sm">Export</Button>
        <Button variant="secondary" size="sm">Add device</Button>
      </div>
      <section id={`op-dev-${view}`} role="tabpanel" tabIndex={0} aria-label="Devices table" className="op-card op-card--flush">
        <Table caption="Devices">
          <thead><tr><th scope="col">Device</th><th scope="col">Owner</th><th scope="col">System</th><th scope="col">Risk</th><th scope="col">Last seen</th><th scope="col">Status</th></tr></thead>
          <tbody>
            {rows.map((d) => (
              <TableRow key={d.name}>
                <td><div className="op-device">{d.icon === "shield" ? <Shield aria-hidden="true" /> : <Monitor aria-hidden="true" />}
                  <div><span className="op-mono">{d.name}</span><span className="op-sub">{d.kind}</span></div></div></td>
                <td>{d.owner}</td>
                <td>{d.system}</td>
                <td><Meter value={d.risk} label={`Risk score for ${d.name}`} /></td>
                <td>{d.seen}</td>
                <td className="op-w-status"><Status tone={statusTone[d.status]} filled={d.status === "Isolated"}>{d.status}</Status></td>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </section>
    </div>
  );
}
