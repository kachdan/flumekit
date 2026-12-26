import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Avatar, Button, Menu, Status, Switch, Table, TableRow } from "../../../src";
import { useStore } from "../store";
import { people } from "../data";

// Made-up settings for the concept. Every control does something, nothing leaves the page.

const notifyRules = [
  { id: "crit-text", label: "Critical alerts by text", desc: "Sent to the on call analyst within a minute.", on: true },
  { id: "high-email", label: "High alerts by email", desc: "Grouped into one email every 15 minutes.", on: true },
  { id: "medium-email", label: "Medium alerts by email", desc: "Only when nobody has looked at them in 4 hours.", on: false },
  { id: "daily", label: "Morning summary", desc: "What happened overnight, at 7:00 Eastern.", on: true },
  { id: "weekly", label: "Weekly report", desc: "Sent to the security contact every Monday.", on: true },
];

export function NotificationsSection() {
  const { notify } = useStore();
  const [key, setKey] = useState(0);
  return (
    <form key={key} className="op-stack op-settings__form" onSubmit={(e) => { e.preventDefault(); notify("Notification settings saved"); }}>
      <section className="op-card op-stack" aria-labelledby="notif-h">
        <div><h2 id="notif-h" className="op-h2">Notifications</h2>
          <p className="op-muted">Who hears about what, and how fast.</p></div>
        <ul className="op-rules">
          {notifyRules.map((r) => <li key={r.id}><Switch label={r.label} description={r.desc} defaultChecked={r.on} /></li>)}
        </ul>
      </section>
      <div className="op-row op-row--end">
        <Button variant="secondary" onClick={() => { setKey(key + 1); notify("Changes discarded"); }}>Cancel</Button>
        <Button type="submit">Save changes</Button>
      </div>
    </form>
  );
}

const startIntegrations = [
  { id: "mail", name: "Email gateway", desc: "Flags phishing and lookalike senders.", on: true, seen: "Synced 2 min ago" },
  { id: "endpoint", name: "Endpoint agent", desc: "Reports from laptops, servers and phones.", on: true, seen: "Synced just now" },
  { id: "directory", name: "Company directory", desc: "People, groups and sign in events.", on: true, seen: "Synced 5 min ago" },
  { id: "tickets", name: "Ticket system", desc: "Opens a ticket for every new incident.", on: false, seen: "Not connected" },
  { id: "chat", name: "Team chat", desc: "Posts Critical alerts to the security channel.", on: false, seen: "Not connected" },
];

export function IntegrationsSection() {
  const { notify } = useStore();
  const [list, setList] = useState(startIntegrations);
  const toggle = (id: string) => setList((l) => l.map((x) => {
    if (x.id !== id) return x;
    const on = !x.on;
    notify(on ? `${x.name} connected` : `${x.name} disconnected`, undefined, on ? { message: "Events start flowing in a minute." } : { status: "warning", message: "Outpost stops getting its events until you connect it again." });
    return { ...x, on, seen: on ? "Synced just now" : "Not connected" };
  }));
  return (
    <section className="op-card op-stack" aria-labelledby="int-h">
      <div><h2 id="int-h" className="op-h2">Integrations</h2>
        <p className="op-muted">Where Outpost gets its events, and where it sends them.</p></div>
      <ul className="op-int">
        {list.map((x) => (
          <li key={x.id}>
            <div className="op-int__text"><strong>{x.name}</strong><span className="op-muted">{x.desc}</span></div>
            <Status tone={x.on ? "success" : "muted"}>{x.seen}</Status>
            <Button size="sm" variant={x.on ? "secondary" : "primary"} onClick={() => toggle(x.id)}
              aria-label={`${x.on ? "Disconnect" : "Connect"} ${x.name}`}>{x.on ? "Disconnect" : "Connect"}</Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

const roles = ["Admin", "Analyst", "Viewer"];
const startRoles: Record<string, string> = { "d.reyes": "Admin", "m.chen": "Viewer", "a.brooks": "Analyst", "j.ortiz": "Viewer", "m.patel": "Viewer", "t.kim": "Viewer" };

export function PeopleSection() {
  const { notify } = useStore();
  const [map, setMap] = useState(startRoles);
  const humans = people.filter((p) => !p.handle.startsWith("svc"));
  return (
    <section className="op-card op-stack" aria-labelledby="ppl-h">
      <div><h2 id="ppl-h" className="op-h2">People and roles</h2>
        <p className="op-muted">Admins change settings. Analysts work alerts. Viewers can only look.</p></div>
      <div className="op-card--flush op-card--menus">
        <Table caption="Outpost access">
          <thead><tr><th scope="col">Person</th><th scope="col">Role in Outpost</th></tr></thead>
          <tbody>
            {humans.map((p) => (
              <TableRow key={p.handle}>
                <td><div className="op-device"><Avatar name={p.initials.split("").join(" ")} size={32} decorative />
                  <div><span className="op-mono">{p.handle}</span><span className="op-sub">{p.role}</span></div></div></td>
                <td>
                  <Menu buttonClassName="op-select" ariaLabel={`Role for ${p.handle}, ${map[p.handle]}`}
                    label={<>{map[p.handle]} <ChevronDown aria-hidden="true" /></>}
                    items={roles.map((r) => ({ id: r, label: r }))}
                    onSelect={(r) => { setMap((m) => ({ ...m, [p.handle]: r })); notify(`${p.handle} is now ${r}`); }} />
                </td>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </div>
    </section>
  );
}

const audit = [
  { when: "Today, 02:31", who: "d.reyes", what: "Contained incident INC-212, locked j.ortiz" },
  { when: "Today, 02:24", who: "Outpost", what: "Closed 41 alerts by quiet rule" },
  { when: "Yesterday, 18:02", who: "a.brooks", what: "Turned on the weekly report" },
  { when: "Yesterday, 09:15", who: "d.reyes", what: "Changed m.chen from Analyst to Viewer" },
  { when: "Mon, 16:40", who: "d.reyes", what: "Connected the company directory" },
  { when: "Mon, 08:12", who: "Outpost", what: "Exported the monthly report" },
];

export function AuditSection() {
  return (
    <section className="op-card op-stack" aria-labelledby="audit-h">
      <div><h2 id="audit-h" className="op-h2">Audit log</h2>
        <p className="op-muted">Every change to this workspace, newest first.</p></div>
      <div className="op-card--flush">
        <Table caption="Audit log">
          <thead><tr><th scope="col">When</th><th scope="col">Who</th><th scope="col">What changed</th></tr></thead>
          <tbody>
            {audit.map((a, i) => (
              <TableRow key={i}><td className="op-nowrap">{a.when}</td><td className="op-mono">{a.who}</td><td>{a.what}</td></TableRow>
            ))}
          </tbody>
        </Table>
      </div>
    </section>
  );
}
