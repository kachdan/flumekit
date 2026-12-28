import { useEffect, useState } from "react";
import { LayoutDashboard, Bell, ShieldAlert, Monitor, Users, FileText, SlidersHorizontal, Search, Shield, Sun, Moon } from "lucide-react";
import { NavItem, Button, SegmentedControl, Toast, ToastRegion, Menu, Avatar } from "../../src";
import { useStore } from "./store";
import { NewIncident } from "./NewIncident";
import { Overview } from "./screens/Overview";
import { Alerts } from "./screens/Alerts";
import { Incidents } from "./screens/Incidents";
import { Devices } from "./screens/Devices";
import { Identities } from "./screens/Identities";
import { Reports } from "./screens/Reports";
import { Settings } from "./screens/Settings";
import { ScreenSkeleton } from "./ScreenSkeleton";
import { demoTheme } from "./demo";

type Route = "overview" | "alerts" | "incidents" | "devices" | "identities" | "reports" | "settings";

const nav: { id: Route; label: string; icon: React.ReactNode }[] = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard /> },
  { id: "alerts", label: "Alerts", icon: <Bell /> },
  { id: "incidents", label: "Incidents", icon: <ShieldAlert /> },
  { id: "devices", label: "Devices", icon: <Monitor /> },
  { id: "identities", label: "Identities", icon: <Users /> },
  { id: "reports", label: "Reports", icon: <FileText /> },
];

const headers: Record<Route, [string, string]> = {
  overview: ["Overview", "Halden Freight, last 24 hours"],
  alerts: ["All alerts", "128 open, grouped from 1,912 events"],
  incidents: ["Incidents", "4 open, 2 contained this week"],
  devices: ["Devices", "412 devices, 23 at risk"],
  identities: ["Identities", "286 people and service accounts"],
  reports: ["Reports", "Weekly and monthly summaries"],
  settings: ["Settings", "Halden Freight workspace"],
};

function readRoute(): Route {
  const r = window.location.hash.replace(/^#\/?/, "") as Route;
  return r in headers ? r : "overview";
}

export function App() {
  const [route, setRoute] = useState<Route>(readRoute);
  const [theme, setTheme] = useState<"dark" | "light">(demoTheme);
  const [range, setRange] = useState("1d");
  const [creating, setCreating] = useState(false);
  const store = useStore();
  const searchable = ["overview", "alerts", "devices", "identities"].includes(route);
  // A short, honest pause: the skeleton fades in with the shape of the page, then the content
  // fades in on top of it while the skeleton fades out, so nothing snaps.
  const [phase, setPhase] = useState<"loading" | "crossfade" | "done">("loading");
  useEffect(() => {
    setPhase("loading");
    const a = window.setTimeout(() => setPhase("crossfade"), 450);
    const b = window.setTimeout(() => setPhase("done"), 450 + 200);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, [route]);
  const loading = phase === "loading";

  useEffect(() => {
    const on = () => { setRoute(readRoute()); document.getElementById("main")?.focus(); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { document.title = `${headers[route][0]} · Outpost`; }, [route]);

  const rangeWords: Record<string, string> = { "1h": "last hour", "1d": "last 24 hours", "1w": "last 7 days", "1m": "last 30 days" };
  const [title, baseSub] = headers[route];
  const sub = route === "overview" ? `Halden Freight, ${rangeWords[range]}` : baseSub;
  return (
    <div className="op">
      <a className="op-skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }}>Skip to content</a>
      <aside className="op-side">
        <div className="op-brand"><Shield aria-hidden="true" /><span>Outpost</span></div>
        {/* On phones the sidebar bottom is hidden, so the account, Settings and the theme live here, top right. */}
        <div className="op-account">
          <Menu align="end" buttonClassName="op-account__btn" ariaLabel="Account, Dana Reyes"
            label={<Avatar name="Dana Reyes" size={32} decorative />}
            items={[
              { id: "settings", label: "Settings" },
              { id: "dark", label: "Dark mode", checked: theme === "dark" },
            ]}
            onSelect={(id) => { if (id === "settings") window.location.hash = "#/settings"; else setTheme(theme === "dark" ? "light" : "dark"); }} />
        </div>
        <nav aria-label="Main" className="op-nav">
          {nav.map((n) => (
            <NavItem key={n.id} href={`#/${n.id}`} icon={n.icon} current={route === n.id}>{n.label}</NavItem>
          ))}
        </nav>
        <div className="op-side__bottom">
          <NavItem href="#/settings" icon={<SlidersHorizontal />} current={route === "settings"}>Settings</NavItem>
          <div className="op-user">
            <div className="op-user__text"><strong>Dana Reyes</strong><span>Analyst, night shift</span></div>
            <button type="button" className="op-theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
              {theme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
            </button>
          </div>
          <p className="op-concept">Concept product. The company, the people and the data are made up.</p>
        </div>
      </aside>
      <div className="op-body">
        <header className="op-top">
          <div className="op-top__title"><h1>{title}</h1><p>{sub}</p></div>
          <div className="op-top__actions">
            <label className="op-search">
              <Search aria-hidden="true" />
              <span className="op-visually-hidden">Search</span>
              <input type="search" placeholder="Search alerts, devices, people" value={store.query}
                onChange={(e) => store.setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !searchable) store.go("alerts"); }} />
            </label>
            <SegmentedControl label="Time range" value={range} onChange={setRange} options={[
              { value: "1h", label: "1h", ariaLabel: "Last hour" }, { value: "1d", label: "1D", ariaLabel: "Last 24 hours" },
              { value: "1w", label: "1W", ariaLabel: "Last 7 days" }, { value: "1m", label: "1M", ariaLabel: "Last 30 days" }]} />
            <Button size="sm" onClick={() => setCreating(true)}>New incident</Button>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="op-main" aria-busy={loading}>
          <span className="op-visually-hidden" role="status">{loading ? `Loading ${title}` : ""}</span>
          <div className="op-stage-wrap">
          {phase !== "done" && <div key={`sk-${route}`} className={`op-sk-layer${phase === "crossfade" ? " op-sk-layer--out" : ""}`} aria-hidden="true"><ScreenSkeleton route={route} /></div>}
          {!loading && <div key={route} className="op-enter">
          {route === "overview" && <Overview />}
          {route === "alerts" && <Alerts />}
          {route === "incidents" && <Incidents />}
          {route === "devices" && <Devices />}
          {route === "identities" && <Identities />}
          {route === "reports" && <Reports />}
          {route === "settings" && <Settings />}
          </div>}
          </div>
          <NewIncident open={creating} onClose={() => setCreating(false)} />
          <ToastRegion>
            {store.toasts.map((t) => (
              <Toast key={t.id} status={t.status} title={t.title} message={t.message}
                actionLabel={t.undo ? "Undo" : undefined}
                onAction={() => { store.dismiss(t.id); t.undo?.(); store.notify("Undone", undefined, { status: "neutral" }); }}
                onClose={() => store.dismiss(t.id)} />
            ))}
          </ToastRegion>
          <p className="op-concept op-concept--foot">Concept product. The company, the people and the data are made up.</p>
        </main>
      </div>
    </div>
  );
}
