import { FileText, Shield, Users, Monitor, SlidersHorizontal } from "lucide-react";
import { Button, StepHealth } from "../../../src";
import { reports, weekBars } from "../data";

const icons: Record<string, React.ReactNode> = {
  file: <FileText aria-hidden="true" />, shield: <Shield aria-hidden="true" />, users: <Users aria-hidden="true" />,
  monitor: <Monitor aria-hidden="true" />, sliders: <SlidersHorizontal aria-hidden="true" />,
};

export function Reports() {
  return (
    <div className="op-stack">
      <section className="op-card op-hero" aria-labelledby="week-h">
        <div className="op-hero__text">
          <p className="op-muted op-small">This week, Dec 15 to 21</p>
          <h2 id="week-h" className="op-h2">Alerts down 18 percent, one incident still open</h2>
          <p className="op-muted">Grouping cut 9,840 raw events to 612 alerts. Median time to respond fell from 26 to 18 minutes. INC-111 is the one to watch.</p>
          <div className="op-row"><Button size="sm">Open weekly summary</Button><Button variant="secondary" size="sm">Share</Button></div>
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
        {reports.map((r) => (
          <li key={r.title} className="op-card op-report" data-dashed={r.dashed || undefined}>
            <h3 className="op-report__title">{icons[r.icon]}{r.title}</h3>
            <p className="op-muted op-small">{r.meta}</p>
            <div className="op-row">
              <span className={`op-small ${r.state === "Ready" ? "op-ok" : "op-muted"}`}>{r.state}</span>
              <span className="op-push" />
              <a className="op-link" href="#/reports" aria-label={`${r.action} ${r.title}`}>{r.action}</a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
