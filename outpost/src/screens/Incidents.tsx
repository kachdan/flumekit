import { IncidentCard, Status } from "../../../src";
import { incidentColumns, incidents } from "../data";

export function Incidents() {
  return (
    <div className="op-board">
      {incidentColumns.map((c) => {
        const items = incidents.filter((i) => i.column === c.id);
        return (
          <section key={c.id} className="op-board__col" aria-labelledby={`col-${c.id}`}>
            <h2 id={`col-${c.id}`} className="op-board__head"><Status tone={c.tone}>{c.label}</Status><span className="op-muted op-small">{items.length}</span></h2>
            <ul className="op-board__list">
              {items.map((i) => (
                <li key={i.id}>
                  <IncidentCard id={i.id} title={i.title} severity={i.severity} scope={i.scope} owner={i.owner}
                    ownerLabel={i.id === "INC-099" ? "Auto" : "Unassigned"} when={i.when} resolved={c.id === "resolved"} href="#/incidents" />
                </li>
              ))}
              {c.id === "new" && <li className="op-drop">Drag an alert here to open an incident</li>}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
