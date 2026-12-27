import { useState } from "react";
import { Avatar, Badge, Button, Dialog, Table, TableRow } from "../../../src";
import { matches, useStore } from "../store";
import { people } from "../data";

const signins = [42, 58, 30, 66, 48, 16, 34];

export function Identities() {
  const { query, sessions, setSessions, notify } = useStore();
  const [selHandle, setSelHandle] = useState("j.ortiz");
  const [confirm, setConfirm] = useState(false);
  const list = people.filter((r) => matches(query, r.handle, r.role));
  const p = list.find((r) => r.handle === selHandle) ?? list[0] ?? people[0];
  const sel = list.indexOf(p);
  const main = p.handle === "j.ortiz";
  return (
    <div className="op-grid op-grid--split">
      <section className="op-card op-card--flush op-self-start">
        <Table caption="People and service accounts">
          <thead><tr><th scope="col">Person</th><th scope="col">Two step sign in</th><th scope="col">Last sign in</th><th scope="col">Risk</th></tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={4} className="op-muted">No one matches that search.</td></tr>}
            {list.map((r, i) => (
              <TableRow key={r.handle} state={i === sel ? "selected" : "default"}>
                <td><div className="op-device"><Avatar name={r.initials.split("").join(" ")} size={32} decorative />
                  <div><button type="button" className="op-rowlink op-mono" aria-current={i === sel || undefined} onClick={() => { setSelHandle(r.handle);
                    if (window.matchMedia("(max-width: 760px)").matches) requestAnimationFrame(() => { const el = document.querySelector<HTMLElement>(".op-panel"); el?.scrollIntoView({ behavior: "smooth", block: "start" }); el?.focus({ preventScroll: true }); }); }}>{r.handle}</button><span className="op-sub">{r.role}</span></div></div></td>
                <td className={r.twoStep === "Off" ? "op-warn" : undefined}>{r.twoStep}</td>
                <td>{r.last}</td>
                <td><Badge severity={r.risk} /></td>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </section>
      <aside className="op-card op-panel" aria-label="Person details" tabIndex={-1}>
        <div className="op-panel__scroll">
          <div className="op-person">
            <Avatar name={p.initials.split("").join(" ")} size={48} decorative />
            <div><h2 className="op-panel__title">{main ? "Jordan Ortiz" : p.handle}</h2><p className="op-muted op-small">{p.role}{main ? " · j.ortiz" : ""}</p></div>
          </div>
          <div><Badge severity={p.risk} /></div>
          {main ? <>
            <p className="op-muted">Signed in from Lisbon at 02:23, 7 minutes after 1,240 failed tries on this account. Jordan has never signed in outside the US.</p>
            <hr className="op-rule" />
            <h3 className="op-h3">Sign ins, last 7 days</h3>
            <div className="op-bars" role="img" aria-label="Sign ins over the last 7 days. The last day includes one sign in from a new country.">
              {signins.map((v, i) => (
                <span key={i} className="op-bars__bar" style={{ height: `${v}px` }}>{i === 6 && <span className="op-bars__new" />}</span>
              ))}
            </div>
            <p className="op-muted op-small">Red is the sign in from a new country.</p>
          </> : null}
          <dl className="op-facts">
            {main && <div><dt>Groups</dt><dd>Payroll, Finance admins</dd></div>}
            <div><dt>Two step sign in</dt><dd>{main ? "Push, approved at 02:23" : p.twoStep}</dd></div>
            <div><dt>Last sign in</dt><dd>{p.last}</dd></div>
            {main && <div><dt>Open sessions</dt><dd>{sessions}</dd></div>}
            {main && <div><dt>Password changed</dt><dd>94 days ago</dd></div>}
          </dl>
        </div>
        <div className="op-panel__actions">
          <Button variant="danger" disabled={main && sessions === 0} onClick={() => setConfirm(true)}>{main && sessions === 0 ? "Signed out" : "Sign out everywhere"}</Button>
          <Button variant="secondary" onClick={() => notify(`Reset link sent to ${p.handle}`, undefined, { message: "It works for 30 minutes." })}>Reset password</Button>
        </div>
      </aside>
      <Dialog open={confirm} onClose={() => setConfirm(false)} title={`Sign ${p.handle} out everywhere?`} actions="stacked"
        description="Every open session ends now. They sign in again with two step sign in."
        footer={<><Button variant="secondary" onClick={() => setConfirm(false)}>Cancel</Button>
          <Button variant="danger" onClick={() => { const before = sessions; if (main) setSessions(0); setConfirm(false); notify(`${p.handle} signed out of every session`, main ? () => setSessions(before) : undefined); }}>Sign out everywhere</Button></>} />
    </div>
  );
}
