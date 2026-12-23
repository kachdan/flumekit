import { useState } from "react";
import { Button, Switch, TextField } from "../../../src";
import { quietRules } from "../data";

const sections = ["Workspace", "Quiet rules", "Notifications", "Integrations", "People and roles", "Audit log"];

export function Settings() {
  const [saved, setSaved] = useState(false);
  return (
    <div className="op-settings">
      <nav aria-label="Settings sections" className="op-subnav">
        {sections.map((s, i) => (
          <a key={s} href={i < 2 ? `#/settings` : "#/settings"} aria-current={i === 0 ? "page" : undefined}
            onClick={(e) => { e.preventDefault(); document.getElementById(i === 1 ? "quiet-h" : "ws-h")?.scrollIntoView({ behavior: "smooth" }); }}>{s}</a>
        ))}
      </nav>
      <form className="op-stack op-settings__form" onSubmit={(e) => { e.preventDefault(); setSaved(true); }} onChange={() => setSaved(false)}>
        <section className="op-card op-stack" aria-labelledby="ws-h">
          <h2 id="ws-h" className="op-h2">Workspace</h2>
          <div className="op-two">
            <TextField label="Company name" defaultValue="Halden Freight" />
            <TextField label="Time zone" defaultValue="Eastern, New York" />
          </div>
          <TextField label="Security contact" type="email" defaultValue="soc@haldenfreight.example" hint="Gets every Critical alert, day or night." />
        </section>
        <section className="op-card op-stack" aria-labelledby="quiet-h">
          <div><h2 id="quiet-h" className="op-h2">Quiet rules</h2>
            <p className="op-muted">Decide what Outpost handles on its own, so people only see what needs them.</p></div>
          <ul className="op-rules">
            {quietRules.map((r) => <li key={r.id}><Switch label={r.label} description={r.desc} defaultChecked={r.on} /></li>)}
          </ul>
        </section>
        <div className="op-row op-row--end">
          <span className="op-small op-muted" role="status">{saved ? "Changes saved" : ""}</span>
          <Button variant="secondary" type="reset" onClick={() => setSaved(false)}>Cancel</Button>
          <Button type="submit">Save changes</Button>
        </div>
      </form>
    </div>
  );
}
