import "./meter.css";

export interface MeterProps {
  /** 0 to 100. */
  value: number;
  /** What the score measures, read by screen readers. */
  label: string;
  /** Show the number beside the bar. On by default. */
  showValue?: boolean;
}

/** Score meter. The gradient belongs to the scale, so the bar reveals more of it as the value grows. */
export function Meter({ value, label, showValue = true }: MeterProps) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <span className="fk-meter">
      <span
        className="fk-meter__track"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={v}
      >
        <span className="fk-meter__level" style={{ width: `${v}%`, backgroundSize: v ? `${10000 / v}% 100%` : undefined }} />
      </span>
      {showValue && <span className="fk-meter__value" aria-hidden="true">{v}</span>}
    </span>
  );
}
