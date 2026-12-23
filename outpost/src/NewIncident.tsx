import { useState } from "react";
import { Button, Dialog, SegmentedControl, TextField } from "../../src";
import { useStore } from "./store";
import type { Severity } from "../../src/Badge";

/** Open a new incident from anywhere. It lands in the New column. */
export function NewIncident({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { incidents, setIncidents, notify, go } = useStore();
  const [title, setTitle] = useState("");
  const [severity, setSeverity] = useState<Severity>("high");
  const [error, setError] = useState("");
  const create = () => {
    if (!title.trim()) { setError("Give the incident a short name, like what happened and where."); return; }
    const next = Math.max(...incidents.map((i) => Number(i.id.split("-")[1]))) + 1;
    const id = `INC-${next}`;
    setIncidents([{ id, severity, title: title.trim(), scope: "Scope not set yet", owner: "Dana Reyes", when: "Opened just now", column: "new" }, ...incidents]);
    setTitle(""); setError(""); onClose(); go("incidents");
    notify(`${id} opened and assigned to you`);
  };
  return (
    <Dialog open={open} onClose={() => { setError(""); onClose(); }} title="New incident" description="It starts in New, assigned to you."
      footer={<><Button variant="secondary" onClick={() => { setError(""); onClose(); }}>Cancel</Button><Button onClick={create}>Open incident</Button></>}>
      <TextField label="What happened" value={title} onChange={(e) => { setTitle(e.target.value); setError(""); }} error={error || undefined}
        placeholder="Phishing email to the finance team" onKeyDown={(e) => { if (e.key === "Enter") create(); }} />
      <div className="op-field">
        <span className="op-field__label" id="sev-l">Severity</span>
        <SegmentedControl label="Severity" size="md" value={severity} onChange={(v) => setSeverity(v as Severity)}
          options={[{ value: "critical", label: "Critical" }, { value: "high", label: "High" }, { value: "medium", label: "Medium" }, { value: "low", label: "Low" }]} />
      </div>
    </Dialog>
  );
}
