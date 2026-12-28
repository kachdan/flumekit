import { useMemo, useState } from "react";
import { Badge, Button, Checkbox, FilterPanel, Status, Table, TableRow, Tabs } from "../../../src";
import { statusTone } from "../data";
import { matches, useStore } from "../store";

const views = [
  { id: "now", label: "Need you now", count: 7, keep: (s: string) => s === "critical" },
  { id: "look", label: "Worth a look", count: 24, keep: (s: string) => s === "high" || s === "medium" },
  { id: "quiet", label: "Quiet", count: 97, keep: (s: string) => s === "low" },
  { id: "all", label: "All", count: 128, keep: () => true },
];

export function Alerts() {
  const [view, setView] = useState("all");
  const [picked, setPicked] = useState<Set<string>>(new Set(["4821", "4820"]));
  const { alerts, setAlerts, devices, setDevices, query, notify } = useStore();
  const [more, setMore] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [facets, setFacets] = useState<Record<string, string[]>>({ severity: [], status: [], source: [] });
  const inView = useMemo(() => alerts.filter((a) => views.find((v) => v.id === view)!.keep(a.severity) && matches(query, a.title, a.target, a.source, a.owner)), [view, alerts, query]);
  const pass = (a: (typeof alerts)[number], skip?: string) =>
    (skip === "severity" || !facets.severity.length || facets.severity.includes(a.severity)) &&
    (skip === "status" || !facets.status.length || facets.status.includes(a.status)) &&
    (skip === "source" || !facets.source.length || facets.source.includes(a.source));
  const rows = inView.filter((a) => pass(a));
  // Each count shows what you'd get if you ticked it, given the other groups' picks.
  const count = (g: "severity" | "status" | "source", v: string) => inView.filter((a) => pass(a, g) && a[g] === v).length;
  const groups = [
    { id: "severity", label: "Severity", options: (["critical", "high", "medium", "low"] as const).map((v) => ({ value: v, label: <Badge severity={v} />, name: v[0].toUpperCase() + v.slice(1), count: count("severity", v) })) },
    { id: "status", label: "Status", options: ["Open", "Investigating", "Resolved", "Closed by rule"].map((v) => ({ value: v, label: v, count: count("status", v) })) },
    { id: "source", label: "Source", options: ["Network", "Endpoint", "Identity", "Cloud", "Physical"].map((v) => ({ value: v, label: v, count: count("source", v) })) },
  ];
  const shown = rows.filter((r) => picked.has(r.id));
  const all = shown.length === rows.length && rows.length > 0;
  const some = shown.length > 0 && !all;
  const toggle = (id: string) => { const n = new Set(picked); n.has(id) ? n.delete(id) : n.add(id); setPicked(n); };
  const targets = devices.filter((d) => shown.some((r) => r.target === d.name) && d.status !== "Isolated");
  const bulk = (patch: Partial<(typeof alerts)[number]>, message: string) => {
    const before = alerts; const ids = new Set(shown.map((r) => r.id));
    setAlerts(alerts.map((a) => (ids.has(a.id) ? { ...a, ...patch } : a))); setPicked(new Set());
    notify(message, () => setAlerts(before));
  };
  const isolate = () => {
    const before = devices; const names = new Set(targets.map((d) => d.name));
    setDevices(devices.map((d) => (names.has(d.name) ? { ...d, status: "Isolated" } : d)));
    notify(`${names.size} ${names.size === 1 ? "device" : "devices"} isolated`, () => setDevices(before));
  };
  return (
    <div className="op-stack">
      <Tabs label="Alert views" value={view} onChange={setView} panelIdPrefix="op-view"
        items={views.map(({ id, label, count }) => ({ id, label, count }))} />
      <div className="op-filters-toggle">
        <Button variant="secondary" size="sm" aria-expanded={showFilters} aria-controls="op-filters"
          onClick={() => setShowFilters(!showFilters)}>
          {showFilters ? "Hide filters" : `Filters${Object.values(facets).flat().length ? ` (${Object.values(facets).flat().length})` : ""}`}
        </Button>
      </div>
      <div className={`op-with-rail${showFilters ? " op-with-rail--open" : ""}`} id="op-filters">
      <FilterPanel groups={groups} selected={facets} onChange={setFacets} label="Filter alerts" />
      <div id={`op-view-${view}`} role="tabpanel" className="op-stack">
        {shown.length > 0 && (
          <div className="op-bulk" role="region" aria-label="Bulk actions">
            <Checkbox aria-label="Clear selection" checked indeterminate={some} onChange={() => setPicked(new Set())} />
            <strong>{shown.length} selected</strong>
            <span className="op-push" />
            <Button variant="secondary" size="sm" onClick={() => bulk({ owner: "Dana Reyes" }, `${shown.length} assigned to you`)}>Assign</Button>
            <Button variant="secondary" size="sm" onClick={() => bulk({ status: "Resolved" }, `${shown.length} resolved`)}>Close as resolved</Button>
            <Button variant="danger" size="sm" disabled={!targets.length} onClick={isolate}>Isolate {targets.length} {targets.length === 1 ? "device" : "devices"}</Button>
            <Button variant="ghost" size="sm" onClick={() => setPicked(new Set())}>Clear</Button>
          </div>
        )}
        <section className="op-card op-card--flush">
          <Table caption="All alerts">
            <thead><tr>
              <th scope="col" className="op-w-check"><Checkbox aria-label="Select all alerts" checked={all} indeterminate={some}
                onChange={() => setPicked(all ? new Set() : new Set([...picked, ...rows.map((r) => r.id)]))} /></th>
              <th scope="col">Severity</th><th scope="col">Alert</th><th scope="col">Source</th><th scope="col">Device or person</th>
              <th scope="col">Owner</th><th scope="col">Status</th><th scope="col">Seen</th>
            </tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={8} className="op-muted">No alerts match. Try fewer filters or a different search.</td></tr>}
              {rows.map((r) => (
                <TableRow key={r.id} state={picked.has(r.id) ? "selected" : r.status === "Closed by rule" ? "quiet" : "default"}>
                  <td className="op-w-check"><Checkbox aria-label={`Select ${r.title}`} checked={picked.has(r.id)} onChange={() => toggle(r.id)} /></td>
                  <td className="op-w-sev"><Badge severity={r.severity} /></td>
                  <td className="fk-table__primary">{r.title}</td>
                  <td>{r.source}</td>
                  <td className="fk-mono">{r.target}</td>
                  <td className={r.owner === "Unassigned" || r.owner === "Auto" ? "op-muted" : undefined}>{r.owner}</td>
                  <td className="op-w-status"><Status tone={statusTone[r.status]}>{r.status}</Status></td>
                  <td>{r.seen}</td>
                </TableRow>
              ))}
            </tbody>
          </Table>
          <div className="op-tablefoot">
            <span className="op-muted op-small">Showing {rows.length} of {views.find((v) => v.id === view)!.count} · Quiet alerts are closed by rules you set in Settings</span>
            {more ? <span className="op-muted op-small" role="status">That's every alert in this concept.</span>
              : <Button variant="secondary" size="sm" onClick={() => setMore(true)}>Load more</Button>}
          </div>
        </section>
      </div>
      </div>
    </div>
  );
}
