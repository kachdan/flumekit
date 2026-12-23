import "./status.css";

export type StatusTone = "default" | "active" | "warning" | "danger" | "success" | "muted";

export interface StatusProps {
  tone?: StatusTone;
  /** Filled mark for a state that took action, like Isolated. Ring otherwise. */
  filled?: boolean;
  children: React.ReactNode;
}

/** Where something stands: a ring plus a word. Different shape from Badge on purpose. */
export function Status({ tone = "default", filled = false, children }: StatusProps) {
  return (
    <span className={`fk-status fk-status--${tone}${filled ? " fk-status--filled" : ""}`}>
      <span className="fk-status__mark" aria-hidden="true" />
      {children}
    </span>
  );
}
