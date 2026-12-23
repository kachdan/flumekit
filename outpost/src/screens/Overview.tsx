import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Play, Pause, Sparkles, X } from "lucide-react";
import { Badge, Button, HealthStrip, Menu, Status, Table, TableRow, Tabs } from "../../../src";
import { statusTone, timeline } from "../data";
import { matches, useStore } from "../store";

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
  const { alerts, setAlerts, devices, setDevices, query, notify, go } = useStore();
  const [views, setViews] = useState<string[]>(["now", "look"]);
  const [statuses, setStatuses] = useState<string[]>(["Open", "Investigating"]);
  const [sources, setSources] = useState<string[]>([]);
  const [selId, setSelId] = useState("4821");
  const [tab, setTab] = useState("overview");
  const sevOf = (sev: string) => (sev === "critical" ? "now" : sev === "high" || sev === "medium" ? "look" : "quiet");
  const rows = alerts.filter((a) => views.includes(sevOf(a.severity)) && statuses.includes(a.status)
    && (!sources.length || sources.includes(a.source)) && matches(query, a.title, a.target, a.source));
  const sel = Math.max(0, rows.findIndex((r) => r.id === selId));
  const a = rows[sel];
  const main = a?.id === "4821";
  const toggle = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const viewNames: Record<string, string> = { now: "Need you now", look: "Worth a look", quiet: "Quiet" };
  const viewLabel = views.length === 0 ? "No views" : views.length === 3 ? "All alerts" : views.map((v, i) => (i ? viewNames[v].toLowerCase() : viewNames[v])).join(" and ");
  const statusLabel = statuses.length ? `Status: ${statuses.join(", ")}` : "Status: none";
  const device = a ? devices.find((d) => d.name === a.target) : undefined;
  const isolated = device?.status === "Isolated";

  const update = (id: string, patch: Partial<(typeof alerts)[number]>, message: string) => {
    const before = alerts;
    setAlerts(alerts.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    notify(message, () => setAlerts(before));
  };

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
            <Menu buttonClassName="op-select op-select--on" label={<>{viewLabel} <ChevronDown aria-hidden="true" /></>}
              items={(["now", "look", "quiet"] as const).map((v) => ({ id: v, label: viewNames[v], checked: views.includes(v) }))}
              onSelect={(v) => toggle(views, setViews, v)} />
            <Menu buttonClassName="op-select" label={<>{statusLabel} <ChevronDown aria-hidden="true" /></>}
              items={["Open", "Investigating", "Resolved", "Closed by rule"].map((v) => ({ id: v, label: v, checked: statuses.includes(v) }))}
              onSelect={(v) => toggle(statuses, setStatuses, v)} />
            {sources.map((src) => (
              <button key={src} type="button" className="op-chip" aria-label={`Remove filter Source ${src}`} onClick={() => toggle(sources, setSources, src)}>
                Source: {src} <X aria-hidden="true" />
              </button>
            ))}
            <Menu buttonClassName="op-textbtn" label="Add filter"
              items={["Network", "Endpoint", "Identity", "Cloud", "Physical"].map((v) => ({ id: v, label: `Source: ${v}`, checked: sources.includes(v) }))}
              onSelect={(v) => toggle(sources, setSources, v)} />
            <span className="op-muted op-small op-push">Severity, then newest · {rows.length}</span>
          </div>
          {rows.length ? (
            <Table caption="Alerts that need a person">
              <thead><tr><th scope="col">Severity</th><th scope="col">Alert</th><th scope="col">Device or person</th><th scope="col">Status</th><th scope="col">Seen</th></tr></thead>
              <tbody>
                {rows.map((r, i) => (
                  <TableRow key={r.id} state={i === sel ? "selected" : r.severity === "medium" || r.severity === "low" ? "quiet" : "default"}>
                    <td className="op-w-sev"><Badge severity={r.severity} /></td>
                    <td><button type="button" className="op-rowlink" aria-current={i === sel || undefined} onClick={() => { setSelId(r.id); setTab("overview"); }}>{r.title}</button></td>
                    <td className="fk-mono">{r.target}</td>
                    <td className="op-w-status"><Status tone={statusTone[r.status]}>{r.status}</Status></td>
                    <td>{r.seen}</td>
                  </TableRow>
                ))}
              </tbody>
            </Table>
          ) : (
            <div className="op-empty"><p>No alerts match these filters.</p>
              <Button variant="secondary" size="sm" onClick={() => { setViews(["now", "look"]); setStatuses(["Open", "Investigating"]); setSources([]); }}>Reset filters</Button></div>
          )}
        </section>
      </div>

      <aside className="op-card op-panel" aria-label="Alert details">
        {a ? <>
        <div className="op-panel__scroll" key={a.id}>
          <div className="op-panel__meta">
            <Badge severity={a.severity} />
            <span className="op-muted op-small">Alert {a.id} · {sel + 1} of {rows.length}</span>
            <span className="op-push" />
            <button type="button" className="op-icon-btn" aria-label="Previous alert" disabled={sel === 0} onClick={() => setSelId(rows[sel - 1].id)}><ChevronUp aria-hidden="true" /></button>
            <button type="button" className="op-icon-btn" aria-label="Next alert" disabled={sel === rows.length - 1} onClick={() => setSelId(rows[sel + 1].id)}><ChevronDown aria-hidden="true" /></button>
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
                <pre className="op-raw" tabIndex={0} aria-label="Raw alert data">{`{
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
          {device ? (
            <Button variant="danger" disabled={isolated} onClick={() => {
              const before = devices;
              setDevices(devices.map((d) => (d.name === device.name ? { ...d, status: "Isolated" } : d)));
              notify(`${device.name} is isolated from the network`, () => setDevices(before));
            }}>{isolated ? "Device isolated" : "Isolate device"}</Button>
          ) : null}
          <Button variant="secondary" disabled={a.owner === "Dana Reyes"} onClick={() => update(a.id, { owner: "Dana Reyes" }, `Alert ${a.id} assigned to you`)}>
            {a.owner === "Dana Reyes" ? "Assigned to you" : "Assign to me"}</Button>
          <Menu align="end" buttonClassName="op-textbtn op-push" label="More" items={[
            { id: "investigate", label: "Mark as investigating", disabled: a.status === "Investigating" },
            { id: "resolve", label: "Resolve" },
            { id: "false", label: "Close as false positive" },
            { id: "copy", label: "Copy alert ID" },
            { id: "all", label: "Open in Alerts" },
          ]} onSelect={(id) => {
            if (id === "investigate") update(a.id, { status: "Investigating" }, `Alert ${a.id} is being investigated`);
            if (id === "resolve") update(a.id, { status: "Resolved" }, `Alert ${a.id} resolved`);
            if (id === "false") update(a.id, { status: "Closed by rule", owner: "Auto" }, `Alert ${a.id} closed as a false positive`);
            if (id === "copy") { navigator.clipboard?.writeText(a.id).catch(() => {}); notify(`Copied ${a.id}`); }
            if (id === "all") go("alerts");
          }} />
        </div>
        </> : <div className="op-empty"><p>Pick an alert to see the details.</p></div>}
      </aside>
    </div>
  );
}
