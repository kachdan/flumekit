import { useState } from "react";
import { Avatar, Badge, Button, Table, TableRow } from "../../../src";
import { people } from "../data";

const signins = [42, 58, 30, 66, 48, 16, 34];

export function Identities() {
  const [sel, setSel] = useState(0);
  const p = people[sel];
  const main = p.handle === "j.ortiz";
  return (
    <div className="op-grid op-grid--split">
      <section className="op-card op-card--flush op-self-start">
        <Table caption="People and service accounts">
          <thead><tr><th scope="col">Person</th><th scope="col">Two step sign in</th><th scope="col">Last sign in</th><th scope="col">Risk</th></tr></thead>
          <tbody>
            {people.map((r, i) => (
              <TableRow key={r.handle} state={i === sel ? "selected" : "default"}>
                <td><div className="op-device"><Avatar name={r.initials.split("").join(" ")} size={32} decorative />
                  <div><button type="button" className="op-rowlink op-mono" aria-current={i === sel || undefined} onClick={() => setSel(i)}>{r.handle}</button><span className="op-sub">{r.role}</span></div></div></td>
                <td className={r.twoStep === "Off" ? "op-warn" : undefined}>{r.twoStep}</td>
                <td>{r.last}</td>
                <td><Badge severity={r.risk} /></td>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </section>
      <aside className="op-card op-panel" aria-label="Person details">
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
            {main && <div><dt>Open sessions</dt><dd>3</dd></div>}
            {main && <div><dt>Password changed</dt><dd>94 days ago</dd></div>}
          </dl>
        </div>
        <div className="op-panel__actions">
          <Button variant="danger">Sign out everywhere</Button>
          <Button variant="secondary">Reset password</Button>
        </div>
      </aside>
    </div>
  );
}
