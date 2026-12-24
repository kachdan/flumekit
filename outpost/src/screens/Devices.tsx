import { useState } from "react";
import { Monitor, Shield } from "lucide-react";
import { Button, Dialog, FilterPanel, Meter, Status, Table, TableRow, Tabs, TextField } from "../../../src";
import { statusTone } from "../data";
import { matches, useStore } from "../store";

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
  const { devices, setDevices, query, notify } = useStore();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState(""); const [kind, setKind] = useState(""); const [err, setErr] = useState("");
  const exportCsv = () => {
    const head = "Device,Type,Owner,System,Risk,Last seen,Status";
    const body = rows.map((d) => [d.name, d.kind, d.owner, d.system, d.risk, d.seen, d.status].map((x) => `"${x}"`).join(","));
    const url = URL.createObjectURL(new Blob([[head, ...body].join("\n")], { type: "text/csv" }));
    const link = document.createElement("a"); link.href = url; link.download = "outpost-devices.csv"; link.click(); URL.revokeObjectURL(url);
    notify(`Exported ${rows.length} devices as CSV`);
  };
  const add = () => {
    if (!name.trim()) { setErr("Enter the device name, like lt-0458."); return; }
    setDevices([{ name: name.trim(), kind: kind.trim() || "New device", icon: "monitor", owner: "Unassigned", system: "Checking", risk: 0, seen: "Now", status: "Healthy" }, ...devices]);
    notify(`${name.trim()} added`); setName(""); setKind(""); setErr(""); setAdding(false);
  };
  const [showFilters, setShowFilters] = useState(false);
  const [facets, setFacets] = useState<Record<string, string[]>>({ status: [], kind: [] });
  const kindOf = (d: (typeof devices)[number]) => d.kind.split(",")[0];
  const inView = devices.filter((d) => keep[view](d.status) && matches(query, d.name, d.kind, d.owner, d.system));
  const pass = (d: (typeof devices)[number], skip?: string) =>
    (skip === "status" || !facets.status.length || facets.status.includes(d.status)) &&
    (skip === "kind" || !facets.kind.length || facets.kind.includes(kindOf(d)));
  const rows = inView.filter((d) => pass(d));
  const kinds = [...new Set(devices.map(kindOf))];
  const groups = [
    { id: "status", label: "Status", options: ["Isolated", "At risk", "Healthy", "Not seen"].map((v) => ({ value: v, label: v, count: inView.filter((d) => pass(d, "status") && d.status === v).length })) },
    { id: "kind", label: "Type", options: kinds.map((v) => ({ value: v, label: v, count: inView.filter((d) => pass(d, "kind") && kindOf(d) === v).length })) },
  ];
  return (
    <div className="op-stack">
      <div className="op-row">
        <Tabs label="Device views" value={view} onChange={setView} panelIdPrefix="op-dev" items={views} />
        <span className="op-push" />
        <Button variant="secondary" size="sm" onClick={exportCsv}>Export</Button>
        <Button variant="secondary" size="sm" onClick={() => setAdding(true)}>Add device</Button>
      </div>
      <div className="op-filters-toggle">
        <Button variant="secondary" size="sm" aria-expanded={showFilters} aria-controls="op-filters"
          onClick={() => setShowFilters(!showFilters)}>
          {showFilters ? "Hide filters" : `Filters${Object.values(facets).flat().length ? ` (${Object.values(facets).flat().length})` : ""}`}
        </Button>
      </div>
      <div className={`op-with-rail${showFilters ? " op-with-rail--open" : ""}`} id="op-filters">
      <FilterPanel groups={groups} selected={facets} onChange={setFacets} label="Filter devices" />
      <section id={`op-dev-${view}`} role="tabpanel" tabIndex={0} aria-label="Devices table" className="op-card op-card--flush">
        <Table caption="Devices">
          <thead><tr><th scope="col">Device</th><th scope="col">Owner</th><th scope="col">System</th><th scope="col">Risk</th><th scope="col">Last seen</th><th scope="col">Status</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={6} className="op-muted">No devices match. Try fewer filters or a different search.</td></tr>}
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
      <Dialog open={adding} onClose={() => { setAdding(false); setErr(""); }} title="Add device" description="Outpost starts watching it right away."
        footer={<><Button variant="secondary" onClick={() => { setAdding(false); setErr(""); }}>Cancel</Button><Button onClick={add}>Add device</Button></>}>
        <TextField label="Device name" value={name} onChange={(e) => { setName(e.target.value); setErr(""); }} error={err || undefined} placeholder="lt-0458" />
        <TextField label="Type" optional value={kind} onChange={(e) => setKind(e.target.value)} placeholder="Laptop, finance" />
      </Dialog>
    </div>
  );
}
