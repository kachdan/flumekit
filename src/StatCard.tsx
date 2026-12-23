import "./statcard.css";

export interface StatCardProps {
  label: string;
  value: React.ReactNode;
  /** Short line under the number, like "up 12 since yesterday". */
  detail?: React.ReactNode;
  /** Colors the detail line. Neutral by default. */
  tone?: "neutral" | "danger" | "success";
}

/** One number that matters, flat, corner 12. */
export function StatCard({ label, value, detail, tone = "neutral" }: StatCardProps) {
  return (
    <section className="fk-stat" aria-label={label}>
      <p className="fk-stat__label">{label}</p>
      <p className="fk-stat__value">{value}</p>
      {detail && <p className={`fk-stat__detail fk-stat__detail--${tone}`}>{detail}</p>}
    </section>
  );
}
