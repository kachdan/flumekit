// Outpost is a concept product. The company, the people and the data are made up.
import type { Severity } from "../../src/Badge";
import type { StatusTone } from "../../src/Status";

export type AlertStatus = "Open" | "Investigating" | "Closed by rule" | "Resolved";
export interface Alert {
  id: string; severity: Severity; title: string; source: string; target: string; owner: string; status: AlertStatus; seen: string;
}

export const statusTone: Record<string, StatusTone> = {
  Open: "default", Investigating: "active", "Closed by rule": "muted", Resolved: "success", Isolated: "danger",
  "At risk": "warning", Healthy: "success", "Not seen": "muted",
};

export const alerts: Alert[] = [
  { id: "4821", severity: "critical", title: "Credential stuffing on VPN gateway", source: "Network", target: "vpn-gw-01", owner: "Dana Reyes", status: "Investigating", seen: "2m" },
  { id: "4820", severity: "critical", title: "Ransomware behavior on a finance laptop", source: "Endpoint", target: "fin-lt-114", owner: "Unassigned", status: "Open", seen: "9m" },
  { id: "4817", severity: "high", title: "Impossible travel sign in", source: "Identity", target: "j.ortiz", owner: "Unassigned", status: "Open", seen: "14m" },
  { id: "4812", severity: "high", title: "Admin role added outside change window", source: "Identity", target: "directory", owner: "Sam Okafor", status: "Open", seen: "31m" },
  { id: "4808", severity: "high", title: "Mass download from shared drive", source: "Cloud", target: "m.chen", owner: "Dana Reyes", status: "Investigating", seen: "52m" },
  { id: "4801", severity: "medium", title: "Unsigned driver loaded", source: "Endpoint", target: "wh-pc-022", owner: "Unassigned", status: "Open", seen: "1h" },
  { id: "4796", severity: "medium", title: "Outbound traffic to a new domain", source: "Network", target: "dock-cam-07", owner: "Unassigned", status: "Open", seen: "2h" },
  { id: "4790", severity: "medium", title: "Disabled antivirus on a kiosk", source: "Endpoint", target: "yard-kiosk-3", owner: "Sam Okafor", status: "Open", seen: "3h" },
  { id: "4752", severity: "medium", title: "Burst of failed sign ins at lunch", source: "Identity", target: "guest-wifi", owner: "Sam Okafor", status: "Resolved", seen: "14h" },
  { id: "4788", severity: "low", title: "Port scan from a known scanner", source: "Network", target: "edge-fw-02", owner: "Auto", status: "Closed by rule", seen: "3h" },
  { id: "4781", severity: "low", title: "Expired certificate on intranet site", source: "Cloud", target: "intranet-01", owner: "Unassigned", status: "Open", seen: "4h" },
  { id: "4776", severity: "low", title: "Too many failed badge reads", source: "Physical", target: "dock-door-2", owner: "Unassigned", status: "Open", seen: "5h" },
  { id: "4770", severity: "low", title: "Old printer firmware", source: "Endpoint", target: "prn-office-1", owner: "Auto", status: "Closed by rule", seen: "6h" },
];

/** The 9 rows the Overview shows: need you now and worth a look, open or investigating. */
export const overviewAlerts = alerts.filter((a) => a.status !== "Closed by rule" && a.id !== "4790" && a.id !== "4776");

export const timeline = [
  { t: "02:14", at: 0, text: "Failed sign ins start from 3 countries" },
  { t: "02:21", at: 0.7, text: "Rate passes 100 a minute" },
  { t: "02:23", at: 0.9, text: "j.ortiz signs in from a new country" },
];

export interface Incident { id: string; severity: Severity; title: string; scope: string; owner?: string; when: string; column: string }
export const incidentColumns = [
  { id: "new", label: "New", tone: "default" as StatusTone },
  { id: "investigating", label: "Investigating", tone: "active" as StatusTone },
  { id: "contained", label: "Contained", tone: "warning" as StatusTone },
  { id: "resolved", label: "Resolved this week", tone: "success" as StatusTone },
];
export const incidents: Incident[] = [
  { id: "INC-112", severity: "critical", title: "Ransomware behavior on a finance laptop", scope: "1 device · 1 person", when: "Opened 9 min ago", column: "new" },
  { id: "INC-111", severity: "critical", title: "Credential stuffing on VPN gateway", scope: "1 gateway · 212 accounts", owner: "Dana Reyes", when: "Opened 22 min ago", column: "investigating" },
  { id: "INC-109", severity: "high", title: "Mass download from shared drive", scope: "1 person · 3,400 files", owner: "Dana Reyes", when: "Opened 1 h ago", column: "investigating" },
  { id: "INC-106", severity: "high", title: "Phishing link clicked in accounts payable", scope: "2 devices · 2 people", owner: "Sam Okafor", when: "Contained 3 h ago", column: "contained" },
  { id: "INC-104", severity: "medium", title: "Unsigned driver on warehouse PC", scope: "1 device", owner: "Sam Okafor", when: "Closed Monday", column: "resolved" },
  { id: "INC-101", severity: "high", title: "Leaked API key in a public repo", scope: "1 service account", owner: "Dana Reyes", when: "Closed Sunday", column: "resolved" },
  { id: "INC-099", severity: "low", title: "Expired certificate on intranet", scope: "1 site", when: "Closed Saturday", column: "resolved" },
];

export interface Device { name: string; kind: string; icon: "monitor" | "shield"; owner: string; system: string; risk: number; seen: string; status: string }
export const devices: Device[] = [
  { name: "fin-lt-114", kind: "Laptop, finance", icon: "monitor", owner: "M. Patel", system: "Windows 11", risk: 98, seen: "Now", status: "Isolated" },
  { name: "vpn-gw-01", kind: "VPN gateway", icon: "shield", owner: "IT", system: "Edge OS 7", risk: 81, seen: "Now", status: "At risk" },
  { name: "wh-pc-022", kind: "Warehouse PC", icon: "monitor", owner: "Shared", system: "Windows 10", risk: 64, seen: "12 min", status: "At risk" },
  { name: "dock-cam-07", kind: "Dock camera", icon: "monitor", owner: "Facilities", system: "Camera firmware 4", risk: 58, seen: "1 min", status: "At risk" },
  { name: "m.chen-mbp", kind: "Laptop, sales", icon: "monitor", owner: "M. Chen", system: "macOS 15", risk: 41, seen: "3 min", status: "Healthy" },
  { name: "yard-kiosk-3", kind: "Yard kiosk", icon: "monitor", owner: "Shared", system: "Windows 11", risk: 37, seen: "5 h", status: "Healthy" },
  { name: "edge-fw-02", kind: "Firewall", icon: "shield", owner: "IT", system: "Firewall 9.2", risk: 12, seen: "Now", status: "Healthy" },
  { name: "prn-office-1", kind: "Printer", icon: "monitor", owner: "Office", system: "Printer firmware 2", risk: 9, seen: "8 days", status: "Not seen" },
  { name: "hr-lt-031", kind: "Laptop, HR", icon: "monitor", owner: "A. Brooks", system: "Windows 11", risk: 6, seen: "2 min", status: "Healthy" },
];

export interface Person { handle: string; role: string; initials: string; twoStep: string; last: string; risk: Severity }
export const people: Person[] = [
  { handle: "j.ortiz", role: "Payroll admin", initials: "JO", twoStep: "On, push", last: "Lisbon, 02:23", risk: "critical" },
  { handle: "m.chen", role: "Sales lead", initials: "MC", twoStep: "On, key", last: "Charlotte, 01:10", risk: "high" },
  { handle: "m.patel", role: "Accounts payable", initials: "MP", twoStep: "On, push", last: "Charlotte, yesterday", risk: "high" },
  { handle: "d.reyes", role: "Security analyst", initials: "DR", twoStep: "On, key", last: "Charlotte, now", risk: "low" },
  { handle: "a.brooks", role: "HR partner", initials: "AB", twoStep: "On, push", last: "Charlotte, 18:40", risk: "low" },
  { handle: "svc-backup", role: "Service account", initials: "SV", twoStep: "Not possible", last: "Server, 01:00", risk: "medium" },
  { handle: "t.kim", role: "Driver", initials: "TK", twoStep: "Off", last: "Mobile, 22:15", risk: "medium" },
];

export const weekBars = [
  { d: "Mon", v: 100 }, { d: "Tue", v: 92 }, { d: "Wed", v: 85 }, { d: "Thu", v: 78 }, { d: "Fri", v: 81 }, { d: "Sat", v: 54 }, { d: "Sun", v: 52 },
];

export const reports = [
  { title: "Monthly board report", icon: "file", meta: "November · 6 pages", state: "Ready", action: "Open" },
  { title: "Incident report, INC-101", icon: "shield", meta: "Leaked API key · closed Sunday", state: "Ready", action: "Open" },
  { title: "Phishing test results", icon: "users", meta: "Q4 · 412 people tested", state: "Ready", action: "Open" },
  { title: "Devices out of date", icon: "monitor", meta: "Updated every Monday", state: "Scheduled", action: "Open" },
  { title: "Sign ins from new countries", icon: "users", meta: "Last 30 days", state: "Ready", action: "Open" },
  { title: "Custom report", icon: "sliders", meta: "Pick data and a schedule", state: "New", action: "Create", dashed: true },
];

export const quietRules = [
  { id: "scanners", label: "Close traffic from known scanners", desc: "Saves about 40 alerts a day.", on: true },
  { id: "repeats", label: "Group repeats within 10 minutes", desc: "One alert instead of hundreds.", on: true },
  { id: "low", label: "Show Low alerts on Overview", desc: "Off keeps the overview calm.", on: false },
  { id: "wake", label: "Wake the on call person for Critical only", desc: "Everything else waits for morning.", on: true },
];
