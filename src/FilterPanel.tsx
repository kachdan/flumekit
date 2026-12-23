import { useId } from "react";
import { Checkbox } from "./Checkbox";
import "./filterpanel.css";

export interface FilterOption { value: string; label: React.ReactNode; count: number; /** Plain text name, used for the accessible label when label is not a string. */ name?: string }
export interface FilterGroup { id: string; label: string; options: FilterOption[] }

export interface FilterPanelProps {
  groups: FilterGroup[];
  /** Selected values per group id. An empty group means no filter on it. */
  selected: Record<string, string[]>;
  onChange: (selected: Record<string, string[]>) => void;
  label?: string;
}

/** Checkboxes grouped by field, each with how many items it matches, so people see the shape of the data before they filter. */
export function FilterPanel({ groups, selected, onChange, label = "Filters" }: FilterPanelProps) {
  const base = useId();
  const any = Object.values(selected).some((v) => v.length);
  const toggle = (g: string, v: string) => {
    const cur = selected[g] ?? [];
    onChange({ ...selected, [g]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] });
  };
  return (
    <section className="fk-filters" aria-label={label}>
      {groups.map((g) => (
        <fieldset key={g.id} className="fk-filters__group">
          <legend className="fk-filters__legend">{g.label}</legend>
          {g.options.map((o) => {
            const id = `${base}-${g.id}-${o.value}`;
            const name = o.name ?? (typeof o.label === "string" ? o.label : o.value);
            return (
              <div key={o.value} className="fk-filters__row" data-empty={o.count === 0 || undefined}>
                <Checkbox id={id} aria-label={`${name}, ${o.count}`} checked={(selected[g.id] ?? []).includes(o.value)} onChange={() => toggle(g.id, o.value)} />
                <label htmlFor={id} className="fk-filters__label" aria-hidden="true">{o.label}</label>
                <span className="fk-filters__count" aria-hidden="true">{o.count}</span>
              </div>
            );
          })}
        </fieldset>
      ))}
      <button type="button" className="fk-filters__clear" disabled={!any} onClick={() => onChange(Object.fromEntries(groups.map((g) => [g.id, []])))}>Clear filters</button>
    </section>
  );
}
