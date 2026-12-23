import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Play, Pause, Sparkles } from "lucide-react";
import { Badge, Button, HealthStrip, Status, Table, TableRow, Tabs } from "../../../src";
import { overviewAlerts, statusTone, timeline } from "../data";

const stages = [
  { n: "1,912", label: "Raw events", tone: "raw" },
  { n: "128", label: "Alerts after grouping", tone: "grouped" },
  { n: "24", label: "Worth a look", tone: "look" },
  { n: "7", label: "Need you now", tone: "now" },
];

/** The flume: a channel that narrows from everything that happened to what needs a person. */
function Flume() {
  // 4 stages, each 170 wide, joined by 105 wide connectors, on a 1000 wide canvas.
  const h = [124, 72, 38, 18];
  const x = [0, 275, 550, 825];
  const w = 175;
  const cy = 62;
  const fills = ["var(--op-flume-raw)", "var(--op-flume-grouped)", "var(--op-flume-look)", "var(--op-flume-now)"];
  return (
    <svg className="op-flume" viewBox="0 0 1000 124" preserveAspectRatio="none" role="img"
      aria-label="1,912 raw events narrow to 128 alerts after grouping, 24 worth a look, and 7 that need you now">
      <defs>
        {[0, 1, 2].map((i) => (
          <linearGradient key={i} id={`op-c${i}`} x1="0" x2="1">
            <stop offset="0" style={{ stopColor: fills[i], stopOpacity: 0.55 }} />
            <stop offset="1" style={{ stopColor: fills[i + 1], stopOpacity: 0.55 }} />
          </linearGradient>
        ))}
        <filter id="op-glow" x="-20%" y="-200%" width="140%" height="500%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      {[0, 1, 2].map((i) => {
        const x0 = x[i] + w, x1 = x[i + 1], m = (x0 + x1) / 2;
        const a = h[i] / 2, b = h[i + 1] / 2;
        return <path key={i} fill={`url(#op-c${i})`}
          d={`M${x0} ${cy - a} C${m} ${cy - a} ${m} ${cy - b} ${x1} ${cy - b} L${x1} ${cy + b} C${m} ${cy + b} ${m} ${cy + a} ${x0} ${cy + a} Z`} />;
      })}
      <rect className="op-flume__glow" x={x[3]} y={cy - 9} width={w} height={18} rx="4" fill={fills[3]} filter="url(#op-glow)" />
      {h.map((hh, i) => <rect key={i} x={x[i]} y={cy - hh / 2} width={w} height={hh} rx={i === 3 ? 4 : 2} fill={fills[i]} />)}
    </svg>
  );
}

function Replay() {
  const [p, setP] = useState(1);
  const [playing, setPlaying] = useState(false);
  const raf = useRef<number>(0);
  useEffect(() => {
    if (!playing) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setP(1); setPlaying(false); return; }
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 4000; last = now;
      setP((v) => { const n = Math.min(1, v + dt); if (n >= 1) setPlaying(false); return n; });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [playing]);
  const minute = 14 + Math.round(p * 10);
  return (
    <section className="op-replay" aria-label="Replay the attack">
      <div className="op-replay__head">
        <button type="button" className="op-play" aria-label={playing ? "Pause replay" : "Play replay"}
          onClick={() => { if (p >= 1) setP(0); setPlaying(!playing); }}>
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
        <h3>Replay the attack</h3>
        <span className="op-mono-sm">02:14 to 02:24</span>
      </div>
      <div className="op-scrub" style={{ ["--p" as string]: p }}>
        <div className="op-scrub__fill" />
        {timeline.map((e) => <span key={e.t} className="op-scrub__dot" data-on={p >= e.at || undefined} style={{ left: `${e.at * 100}%` }} />)}
        <input type="range" min={0} max={100} value={Math.round(p * 100)} aria-label="Replay position"
          aria-valuetext={`02:${String(minute).padStart(2, "0")}`}
          onChange={(e) => { setPlaying(false); setP(Number(e.target.value) / 100); }} />
      </div>
      <div className="op-live">
        {p < 1
          ? <button type="button" className="op-live__jump" onClick={() => { setPlaying(false); setP(1); }}>Jump to live</button>
          : <span className="op-live__pill"><span className="op-live__dot" aria-hidden="true" />Live</span>}
      </div>
      <ol className="op-timeline">
        {timeline.map((e) => (
          <li key={e.t} data-on={p >= e.at || undefined}><span className="op-mono-sm">{e.t}</span>{e.text}</li>
        ))}
      </ol>
    </section>
  );
}

export function Overview() {
  const [sel, setSel] = useState(0);
  const [tab, setTab] = useState("overview");
  const [isolated, setIsolated] = useState(false);
  const a = overviewAlerts[sel];
  const main = a.id === "4821";
  return (
    <div className="op-grid op-grid--overview">
      <div className="op-col">
        <section className="op-card op-flume-card" aria-labelledby="flume-h">
          <div className="op-flume-card__head">
            <div>
              <h2 id="flume-h" className="op-h2">1 in 273 events needs a person</h2>
              <p className="op-muted">Outpost groups and clears the rest, so tonight you only look at 7.</p>
            </div>
            <p className="op-muted op-small">Time to respond 18 min · 4 faster than last week</p>
          </div>
          <Flume />
          <dl className="op-stages">
            {stages.map((s) => (
              <div key={s.label} className={`op-stage op-stage--${s.tone}`}><dt>{s.label}</dt><dd>{s.n}</dd></div>
            ))}
          </dl>
          <HealthStrip start="24 h ago" end="Now" summary="Quiet until the last hour: 2 critical and 3 high alerts."
            marks={[
              { at: 0.964, label: "High, mass download from shared drive, 52 min ago", tone: "warning" },
              { at: 0.978, label: "High, admin role added outside change window, 31 min ago", tone: "warning" },
              { at: 0.99, label: "High, impossible travel sign in, 14 min ago", tone: "warning" },
              { at: 0.994, label: "Critical, ransomware behavior on a finance laptop, 9 min ago" },
              { at: 0.999, label: "Critical, credential stuffing on VPN gateway, 2 min ago" },
            ]} />
        </section>

        <section className="op-card op-card--flush" aria-label="Alerts that need a person">
          <div className="op-filters">
            <button type="button" className="op-select op-select--on">Need you now and worth a look <ChevronDown aria-hidden="true" /></button>
            <button type="button" className="op-select">Status: Open, Investigating <ChevronDown aria-hidden="true" /></button>
            <Button variant="ghost" size="sm">Add filter</Button>
            <span className="op-muted op-small op-push">Severity, then newest · 24</span>
          </div>
          <Table caption="Alerts that need a person">
            <thead><tr><th scope="col">Severity</th><th scope="col">Alert</th><th scope="col">Device or person</th><th scope="col">Status</th><th scope="col">Seen</th></tr></thead>
            <tbody>
              {overviewAlerts.map((r, i) => (
                <TableRow key={r.id} state={i === sel ? "selected" : r.severity === "medium" || r.severity === "low" ? "quiet" : "default"}>
                  <td className="op-w-sev"><Badge severity={r.severity} /></td>
                  <td><button type="button" className="op-rowlink" aria-current={i === sel || undefined} onClick={() => { setSel(i); setTab("overview"); }}>{r.title}</button></td>
                  <td className="fk-mono">{r.target}</td>
                  <td className="op-w-status"><Status tone={statusTone[r.status]}>{r.status}</Status></td>
                  <td>{r.seen}</td>
                </TableRow>
              ))}
            </tbody>
          </Table>
        </section>
      </div>

      <aside className="op-card op-panel" aria-label="Alert details">
        <div className="op-panel__scroll">
          <div className="op-panel__meta">
            <Badge severity={a.severity} />
            <span className="op-muted op-small">Alert {a.id} · {sel + 1} of 24</span>
            <span className="op-push" />
            <button type="button" className="op-icon-btn" aria-label="Previous alert" disabled={sel === 0} onClick={() => setSel(sel - 1)}><ChevronUp aria-hidden="true" /></button>
            <button type="button" className="op-icon-btn" aria-label="Next alert" disabled={sel === overviewAlerts.length - 1} onClick={() => setSel(sel + 1)}><ChevronDown aria-hidden="true" /></button>
          </div>
          <h2 className="op-panel__title">{a.title}</h2>
          {main ? (
            <p className="op-muted">1,240 failed sign ins from 3 countries in 10 minutes. 2 accounts got in after, and one of them is an admin.</p>
          ) : (
            <dl className="op-facts">
              <div><dt>Source</dt><dd>{a.source}</dd></div>
              <div><dt>Device or person</dt><dd className="op-mono">{a.target}</dd></div>
              <div><dt>Owner</dt><dd>{a.owner}</dd></div>
              <div><dt>Status</dt><dd><Status tone={statusTone[a.status]}>{a.status}</Status></dd></div>
              <div><dt>Seen</dt><dd>{a.seen} ago</dd></div>
            </dl>
          )}
          {main && <>
            <Tabs label="Alert views" value={tab} onChange={setTab} panelIdPrefix="op-alert"
              items={[{ id: "overview", label: "Overview" }, { id: "timeline", label: "Timeline" }, { id: "raw", label: "Raw" }]} />
            <div id={`op-alert-${tab}`} role="tabpanel" className="op-tabpanel">
              {tab === "overview" && <>
                <section className="op-ai" aria-label="Outpost's read, a suggestion">
                  <div className="op-ai__head"><Sparkles aria-hidden="true" /><h3>Outpost's read</h3><span className="op-push op-small op-muted">Suggestion</span></div>
                  <p>A password spraying attack that worked once. The admin account j.ortiz is the risk, not the gateway.</p>
                  <p className="op-muted">Why: the same 38 addresses, 2 sign ins right after the failures, and a country j.ortiz has never used.</p>
                  <div className="op-confidence"><span className="op-muted op-small">Confidence</span>
                    <span className="op-confidence__bar" role="meter" aria-label="Confidence" aria-valuemin={0} aria-valuemax={100} aria-valuenow={86}><span style={{ width: "86%" }} /></span>
                    <span className="op-small">86%, high</span></div>
                </section>
                <Replay />
              </>}
              {tab === "timeline" && (
                <ol className="op-timeline op-timeline--all">
                  {timeline.map((e) => <li key={e.t} data-on><span className="op-mono-sm">{e.t}</span>{e.text}</li>)}
                </ol>
              )}
              {tab === "raw" && (
                <pre className="op-raw">{`{
  "alert": 4821,
  "rule": "credential_stuffing",
  "target": "vpn-gw-01",
  "failed_sign_ins": 1240,
  "source_countries": 3,
  "window_minutes": 10,
  "accounts_signed_in": 2,
  "admin_accounts": ["j.ortiz"]
}`}</pre>
              )}
            </div>
          </>}
        </div>
        <div className="op-panel__actions">
          <Button variant="danger" size="md" disabled={isolated} onClick={() => setIsolated(true)}>{isolated ? "Device isolated" : "Isolate device"}</Button>
          <Button variant="secondary">Assign to me</Button>
          <Button variant="ghost">More</Button>
        </div>
        <p className="op-visually-hidden" role="status">{isolated ? "vpn-gw-01 is isolated" : ""}</p>
      </aside>
    </div>
  );
}
