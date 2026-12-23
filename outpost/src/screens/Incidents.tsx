import { useState } from "react";
import { Badge, Button, Dialog, IncidentCard, Menu, Status } from "../../../src";
import { incidentColumns } from "../data";
import { useStore } from "../store";

const whenFor: Record<string, string> = { new: "Opened just now", investigating: "Investigating now", contained: "Contained just now", resolved: "Closed just now" };

export function Incidents() {
  const { incidents, setIncidents, notify } = useStore();
  const [openId, setOpenId] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const inc = incidents.find((i) => i.id === openId);
  const label = (c: string) => incidentColumns.find((x) => x.id === c)!.label;

  const move = (id: string, column: string) => {
    const it = incidents.find((i) => i.id === id); if (!it || it.column === column) return;
    const before = incidents;
    setIncidents(incidents.map((i) => (i.id === id ? { ...i, column, when: whenFor[column] } : i)));
    notify(`${id} moved to ${label(column)}`, () => setIncidents(before));
  };

  return (
    <>
      <p className="op-muted op-small op-hint">Drag a card to another column, or open it to move it.</p>
      <div className="op-board">
        {incidentColumns.map((c) => {
          const items = incidents.filter((i) => i.column === c.id);
          return (
            <section key={c.id} className="op-board__col" aria-labelledby={`col-${c.id}`} data-over={over === c.id || undefined}
              onDragOver={(e) => { if (dragging) { e.preventDefault(); setOver(c.id); } }}
              onDragLeave={() => setOver(null)}
              onDrop={(e) => { e.preventDefault(); if (dragging) move(dragging, c.id); setDragging(null); setOver(null); }}>
              <h2 id={`col-${c.id}`} className="op-board__head"><Status tone={c.tone}>{c.label}</Status><span className="op-muted op-small">{items.length}</span></h2>
              <ul className="op-board__list">
                {items.map((i) => (
                  <li key={i.id} draggable onDragStart={() => setDragging(i.id)} onDragEnd={() => { setDragging(null); setOver(null); }}
                    data-dragging={dragging === i.id || undefined}>
                    <IncidentCard id={i.id} title={i.title} severity={i.severity} scope={i.scope} owner={i.owner}
                      ownerLabel={i.id === "INC-099" ? "Auto" : "Unassigned"} when={i.when} resolved={c.id === "resolved"} onOpen={() => setOpenId(i.id)} />
                  </li>
                ))}
                {items.length === 0 && <li className="op-drop">Drop a card here</li>}
              </ul>
            </section>
          );
        })}
      </div>
      <Dialog open={!!inc} onClose={() => setOpenId(null)} size="md" title={inc?.title ?? ""}
        description={inc ? `${inc.id} · ${inc.scope}` : undefined}
        footer={inc && <>
          <Menu align="end" buttonClassName="fk-button fk-button--secondary fk-button--md" label="Move to"
            items={incidentColumns.map((c) => ({ id: c.id, label: c.label, disabled: c.id === inc.column }))}
            onSelect={(col) => { move(inc.id, col); setOpenId(null); }} />
          <Button variant="secondary" disabled={inc.owner === "Dana Reyes"} onClick={() => {
            const before = incidents; setIncidents(incidents.map((x) => (x.id === inc.id ? { ...x, owner: "Dana Reyes" } : x)));
            notify(`${inc.id} assigned to you`, () => setIncidents(before));
          }}>{inc.owner === "Dana Reyes" ? "Assigned to you" : "Assign to me"}</Button>
          <Button onClick={() => setOpenId(null)}>Done</Button>
        </>}>
        {inc && (
          <dl className="op-facts">
            <div><dt>Severity</dt><dd><Badge severity={inc.severity} /></dd></div>
            <div><dt>Stage</dt><dd><Status tone={incidentColumns.find((c) => c.id === inc.column)!.tone}>{label(inc.column)}</Status></dd></div>
            <div><dt>Owner</dt><dd>{inc.owner ?? (inc.id === "INC-099" ? "Auto" : "Unassigned")}</dd></div>
            <div><dt>Last change</dt><dd>{inc.when}</dd></div>
          </dl>
        )}
      </Dialog>
    </>
  );
}
