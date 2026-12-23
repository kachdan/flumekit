import "./badge.css";

export type Severity = "critical" | "high" | "medium" | "low";

export interface BadgeProps {
  severity: Severity;
  /** Visible word. Defaults to the severity name. */
  children?: React.ReactNode;
}

const words: Record<Severity, string> = { critical: "Critical", high: "High", medium: "Medium", low: "Low" };

/** Severity badge. Color is never the only signal: the word always shows. */
export function Badge({ severity, children }: BadgeProps) {
  return (
    <span className={`fk-badge fk-badge--${severity}`}>
      <span className="fk-badge__dot" aria-hidden="true" />
      {children ?? words[severity]}
    </span>
  );
}
