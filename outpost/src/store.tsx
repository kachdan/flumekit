import { createContext, useCallback, useContext, useRef, useState } from "react";
import type { ToastStatus } from "../../src";
import { alerts as seedAlerts, incidents as seedIncidents, devices as seedDevices, type Alert, type Incident, type Device } from "./data";

/** Everything the concept can change, kept in memory. A refresh puts it all back. */
interface Store {
  alerts: Alert[]; setAlerts: React.Dispatch<React.SetStateAction<Alert[]>>;
  incidents: Incident[]; setIncidents: React.Dispatch<React.SetStateAction<Incident[]>>;
  devices: Device[]; setDevices: React.Dispatch<React.SetStateAction<Device[]>>;
  sessions: number; setSessions: (n: number) => void;
  query: string; setQuery: (q: string) => void;
  toasts: Note[];
  /** Shows a toast, top right. Success by default. With undo, it offers Undo for 6 seconds. */
  notify: (title: string, undo?: () => void, opts?: { status?: ToastStatus; message?: string }) => void;
  dismiss: (id: number) => void;
  go: (route: string) => void;
}

export interface Note { id: number; title: string; message?: string; status: ToastStatus; undo?: () => void }

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [alerts, setAlerts] = useState(seedAlerts);
  const [incidents, setIncidents] = useState(seedIncidents);
  const [devices, setDevices] = useState(seedDevices);
  const [sessions, setSessions] = useState(3);
  const [query, setQuery] = useState("");
  const [toasts, setToasts] = useState<Note[]>([]);
  const next = useRef(1);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const notify = useCallback((title: string, undo?: () => void, opts?: { status?: ToastStatus; message?: string }) => {
    const id = next.current++;
    const status = opts?.status ?? "success";
    // Newest on top, at most 3. Success and info leave on their own, warnings and errors wait to be closed.
    setToasts((t) => [{ id, title, message: opts?.message, status, undo }, ...t].slice(0, 3));
    if (status !== "warning" && status !== "danger") window.setTimeout(() => dismiss(id), undo ? 6000 : 5000);
  }, [dismiss]);
  const go = useCallback((route: string) => { window.location.hash = `#/${route}`; }, []);
  return (
    <Ctx.Provider value={{ alerts, setAlerts, incidents, setIncidents, devices, setDevices, sessions, setSessions, query, setQuery, toasts, notify, dismiss, go }}>
      {children}
    </Ctx.Provider>
  );
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside StoreProvider");
  return s;
}

/** Case-insensitive match on any of the given fields. */
export function matches(q: string, ...fields: string[]) {
  const n = q.trim().toLowerCase();
  return !n || fields.some((f) => f.toLowerCase().includes(n));
}
