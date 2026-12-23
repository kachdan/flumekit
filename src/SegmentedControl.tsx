import { useRef } from "react";
import "./segmented.css";

export interface SegmentOption { value: string; label: string; /** Full name for screen readers when the label is short, like "1D". */ ariaLabel?: string }

export interface SegmentedControlProps {
  options: SegmentOption[];
  value: string;
  onChange: (value: string) => void;
  /** Names the group, like "Time range". */
  label: string;
  size?: "sm" | "md";
}

/** Pick one of a few short options, all visible at once. A radio group underneath, so arrow keys move the choice. */
export function SegmentedControl({ options, value, onChange, label, size = "sm" }: SegmentedControlProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (e: React.KeyboardEvent, i: number) => {
    const n = options.length;
    const next = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % n : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i - 1 + n) % n : -1;
    if (next < 0) return;
    e.preventDefault(); onChange(options[next].value); refs.current[next]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} className={`fk-segmented fk-segmented--${size}`}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button key={o.value} ref={(el) => { refs.current[i] = el; }} type="button" role="radio" aria-checked={on}
            aria-label={o.ariaLabel} tabIndex={on ? 0 : -1} className="fk-segmented__item"
            onClick={() => onChange(o.value)} onKeyDown={(e) => move(e, i)}>{o.label}</button>
        );
      })}
    </div>
  );
}
