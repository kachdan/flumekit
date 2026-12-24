import { useState } from "react";
import { Button, Switch, TextField } from "../../../src";
import { useStore } from "../store";
import { quietRules } from "../data";
import { NotificationsSection, IntegrationsSection, PeopleSection, AuditSection } from "./SettingsMore";

const sections = ["Workspace", "Quiet rules", "Notifications", "Integrations", "People and roles", "Audit log"];

export function Settings() {
  const { notify } = useStore();
  const [section, setSection] = useState("Workspace");
  const [formKey, setFormKey] = useState(0);
  const core = section === "Workspace" || section === "Quiet rules";
  return (
    <div className="op-settings">
      <nav aria-label="Settings sections" className="op-subnav">
        {sections.map((s) => (
          <a key={s} href="#/settings" aria-current={section === s ? "page" : undefined}
            onClick={(e) => { e.preventDefault(); setSection(s); e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
              if (s === "Workspace" || s === "Quiet rules") requestAnimationFrame(() => document.getElementById(s === "Quiet rules" ? "quiet-h" : "ws-h")?.scrollIntoView({ behavior: "smooth", block: "start" })); }}>{s}</a>
        ))}
      </nav>
      {!core ? (
        <div key={section} className="op-stack op-enter">
          {section === "Notifications" && <NotificationsSection />}
          {section === "Integrations" && <IntegrationsSection />}
          {section === "People and roles" && <PeopleSection />}
          {section === "Audit log" && <AuditSection />}
        </div>
      ) : (
      <form key={formKey} className="op-stack op-settings__form" onSubmit={(e) => { e.preventDefault(); notify("Settings saved"); }}>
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
          <Button variant="secondary" onClick={() => { setFormKey(formKey + 1); notify("Changes discarded"); }}>Cancel</Button>
          <Button type="submit">Save changes</Button>
        </div>
      </form>
      )}
    </div>
  );
}
