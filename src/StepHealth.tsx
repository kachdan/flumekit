import "./stephealth.css";

export interface Step { label: string; /** 0 to 100, how well this step is doing. */ value: number; detail?: string }

export interface StepHealthProps {
  steps: Step[];
  /** Names the whole path, like "Where alerts get stuck". */
  label: string;
}

/** A path broken into its steps, each with how well it's doing, so the slow step stands out. Flat; the weak step turns amber or red. */
export function StepHealth({ steps, label }: StepHealthProps) {
  const tone = (v: number) => (v >= 90 ? "ok" : v >= 75 ? "warning" : "danger");
  return (
    <ol className="fk-steps" aria-label={label}>
      {steps.map((s) => (
        <li key={s.label} className={`fk-steps__step fk-steps__step--${tone(s.value)}`}>
          <span className="fk-steps__bar" aria-hidden="true"><span style={{ width: `${s.value}%` }} /></span>
          <span className="fk-steps__label">{s.label}</span>
          <span className="fk-steps__value">{s.value}%</span>
          {s.detail && <span className="fk-steps__detail">{s.detail}</span>}
        </li>
      ))}
    </ol>
  );
}
