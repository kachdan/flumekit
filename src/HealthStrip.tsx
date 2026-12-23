import "./healthstrip.css";

export interface HealthMark { at: number; label: string; /** Something broke (red) or was worth a look (amber). */ tone?: "danger" | "warning" }

export interface HealthStripProps {
  /** Where each mark sits, 0 at the start of the window and 1 at now. */
  marks: HealthMark[];
  /** Start and end labels, like "24 h ago" and "Now". */
  start: string;
  end: string;
  /** One sentence that says what the strip shows, for screen readers and as the visible caption. */
  summary: string;
}

/** A whole window of time in one calm line. Color shows up only where something went wrong. */
export function HealthStrip({ marks, start, end, summary }: HealthStripProps) {
  return (
    <figure className="fk-health">
      <div className="fk-health__track" role="img" aria-label={`${summary} ${marks.map((m) => m.label).join(". ")}.`}>
        {marks.map((m, i) => (
          <span key={i} className={`fk-health__mark fk-health__mark--${m.tone ?? "danger"}`} style={{ left: `${m.at * 100}%` }} title={m.label} />
        ))}
      </div>
      <figcaption className="fk-health__caption"><span>{start}</span><span className="fk-health__summary">{summary}</span><span>{end}</span></figcaption>
    </figure>
  );
}
