import { useId, useRef } from "react";
import "./tabs.css";

export interface TabItem { id: string; label: string; count?: number }

export interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  /** Names the tab list for screen readers. */
  label: string;
  /** Id prefix for the panels this list controls: panel ids are `${panelIdPrefix}-${item.id}`. */
  panelIdPrefix?: string;
}

/** Views of the same data. Arrow keys move between tabs. */
export function Tabs({ items, value, onChange, label, panelIdPrefix }: TabsProps) {
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = items.length;
    const next = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    onChange(items[next].id);
    refs.current[next]?.focus();
  };
  return (
    <div className="fk-tabs" role="tablist" aria-label={label}>
      {items.map((t, i) => {
        const on = t.id === value;
        return (
          <button
            key={t.id}
            ref={(el) => { refs.current[i] = el; }}
            id={`${base}-${t.id}`}
            type="button"
            role="tab"
            aria-selected={on}
            aria-controls={panelIdPrefix ? `${panelIdPrefix}-${t.id}` : undefined}
            tabIndex={on ? 0 : -1}
            className="fk-tab"
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {t.label}
            {t.count !== undefined && <span className="fk-tab__count">{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
