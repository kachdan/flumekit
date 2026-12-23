import { createContext, useCallback, useContext, useRef, useState } from "react";
import { alerts as seedAlerts, incidents as seedIncidents, devices as seedDevices, type Alert, type Incident, type Device } from "./data";

/** Everything the concept can change, kept in memory. A refresh puts it all back. */
interface Store {
  alerts: Alert[]; setAlerts: React.Dispatch<React.SetStateAction<Alert[]>>;
  incidents: Incident[]; setIncidents: React.Dispatch<React.SetStateAction<Incident[]>>;
  devices: Device[]; setDevices: React.Dispatch<React.SetStateAction<Device[]>>;
  sessions: number; setSessions: (n: number) => void;
  query: string; setQuery: (q: string) => void;
  toast: { message: string; undo?: () => void };
  notify: (message: string, undo?: () => void) => void;
  go: (route: string) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [alerts, setAlerts] = useState(seedAlerts);
  const [incidents, setIncidents] = useState(seedIncidents);
  const [devices, setDevices] = useState(seedDevices);
  const [sessions, setSessions] = useState(3);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<{ message: string; undo?: () => void }>({ message: "" });
  const timer = useRef(0);
  const notify = useCallback((message: string, undo?: () => void) => {
    window.clearTimeout(timer.current);
    setToast({ message, undo });
    timer.current = window.setTimeout(() => setToast({ message: "" }), undo ? 6000 : 3500);
  }, []);
  const go = useCallback((route: string) => { window.location.hash = `#/${route}`; }, []);
  return (
    <Ctx.Provider value={{ alerts, setAlerts, incidents, setIncidents, devices, setDevices, sessions, setSessions, query, setQuery, toast, notify, go }}>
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
