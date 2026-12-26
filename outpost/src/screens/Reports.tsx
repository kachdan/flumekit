import { FileText, Shield, Users, Monitor, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Button, Dialog, StepHealth, TextField } from "../../../src";
import { useStore } from "../store";
import { reports, weekBars } from "../data";

const icons: Record<string, React.ReactNode> = {
  file: <FileText aria-hidden="true" />, shield: <Shield aria-hidden="true" />, users: <Users aria-hidden="true" />,
  monitor: <Monitor aria-hidden="true" />, sliders: <SlidersHorizontal aria-hidden="true" />,
};

export function Reports() {
  const { notify } = useStore();
  const [list, setList] = useState(reports);
  const [open, setOpen] = useState<(typeof reports)[number] | "weekly" | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState(""); const [err, setErr] = useState("");
  const share = () => { navigator.clipboard?.writeText(window.location.href).catch(() => {}); notify("Link to this week's summary copied"); };
  const create = () => {
    if (!name.trim()) { setErr("Name the report, like Weekly phishing trends."); return; }
    setList([...list.slice(0, -1), { title: name.trim(), icon: "file", meta: "Every Monday", state: "Scheduled", action: "Open" }, list[list.length - 1]]);
    notify(`${name.trim()} scheduled for Mondays`); setName(""); setErr(""); setCreating(false);
  };
  const r = open && open !== "weekly" ? open : null;
  return (
    <div className="op-stack">
      <section className="op-card op-hero" aria-labelledby="week-h">
        <div className="op-hero__text">
          <p className="op-muted op-small">This week, Dec 15 to 21</p>
          <h2 id="week-h" className="op-h2">Alerts down 18 percent, one incident still open</h2>
          <p className="op-muted">Grouping cut 9,840 raw events to 612 alerts. Median time to respond fell from 26 to 18 minutes. INC-111 is the one to watch.</p>
          <div className="op-row"><Button size="sm" onClick={() => setOpen("weekly")}>Open weekly summary</Button><Button variant="secondary" size="sm" onClick={share}>Share</Button></div>
        </div>
        <div className="op-week" role="img" aria-label="Alerts each day this week, falling from Monday to Sunday">
          {weekBars.map((b, i) => (
            <div key={b.d} className="op-week__day"><span className="op-week__bar" data-today={i === 6 || undefined} style={{ height: `${b.v * 0.68}px` }} /><span className="op-small op-muted">{b.d}</span></div>
          ))}
        </div>
      </section>
      <section className="op-card op-stack" aria-labelledby="steps-h">
        <div><h2 id="steps-h" className="op-h2">Where alerts get stuck</h2>
          <p className="op-muted">Each step an alert goes through this week, and how much of it got through on time.</p></div>
        <StepHealth label="Alert steps this week" steps={[
          { label: "Detect", value: 100, detail: "9,840 events seen" },
          { label: "Group", value: 98, detail: "612 alerts" },
          { label: "Triage", value: 81, detail: "Median 18 min" },
          { label: "Contain", value: 64, detail: "1 incident still open" },
        ]} />
      </section>
      <h2 className="op-h3">All reports</h2>
      <ul className="op-reports">
        {list.map((r) => (
          <li key={r.title} className="op-card op-report" data-dashed={r.dashed || undefined}>
            <h3 className="op-report__title">{icons[r.icon]}{r.title}</h3>
            <p className="op-muted op-small">{r.meta}</p>
            <div className="op-row">
              <span className={`op-small ${r.state === "Ready" ? "op-ok" : "op-muted"}`}>{r.state}</span>
              <span className="op-push" />
              <button type="button" className="op-textbtn" aria-label={`${r.action} ${r.title}`} onClick={() => (r.action === "Create" ? setCreating(true) : setOpen(r))}>{r.action}</button>
            </div>
          </li>
        ))}
      </ul>
      <Dialog open={open === "weekly"} onClose={() => setOpen(null)} size="md" title="Weekly summary, Dec 15 to 21"
        description="Alerts down 18 percent, one incident still open."
        footer={<><Button variant="secondary" onClick={share}>Share</Button><Button onClick={() => setOpen(null)}>Done</Button></>}>
        <p>Grouping cut 9,840 raw events to 612 alerts. Median time to respond fell from 26 to 18 minutes. INC-111 is the one to watch.</p>
        <StepHealth label="Alert steps this week" steps={[
          { label: "Detect", value: 100, detail: "9,840 events seen" }, { label: "Group", value: 98, detail: "612 alerts" },
          { label: "Triage", value: 81, detail: "Median 18 min" }, { label: "Contain", value: 64, detail: "1 incident still open" }]} />
      </Dialog>
      <Dialog open={!!r} onClose={() => setOpen(null)} title={r?.title ?? ""} description={r ? `${r.meta} · ${r.state}` : undefined}
        footer={<><Button variant="secondary" onClick={() => { notify(`${r?.title} is downloading`, undefined, { status: "info", message: "It lands in your downloads in a few seconds." }); }}>Download PDF</Button><Button onClick={() => setOpen(null)}>Done</Button></>}>
        <p className="op-muted">This report is part of the concept, so there's no file behind it.</p>
      </Dialog>
      <Dialog open={creating} onClose={() => { setCreating(false); setErr(""); }} title="Custom report" description="Pick a name. It runs every Monday."
        footer={<><Button variant="secondary" onClick={() => { setCreating(false); setErr(""); }}>Cancel</Button><Button onClick={create}>Create report</Button></>}>
        <TextField label="Report name" value={name} onChange={(e) => { setName(e.target.value); setErr(""); }} error={err || undefined} placeholder="Weekly phishing trends" />
      </Dialog>
    </div>
  );
}
