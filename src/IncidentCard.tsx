import { Badge, type Severity } from "./Badge";
import { Avatar } from "./Avatar";
import "./incidentcard.css";

export interface IncidentCardProps {
  id: string;
  title: string;
  severity: Severity;
  scope: string;
  owner: string;
  when: string;
  resolved?: boolean;
  href?: string;
}

/** One incident on the board. Resolved cards fade so open work stands out. */
export function IncidentCard({ id, title, severity, scope, owner, when, resolved = false, href }: IncidentCardProps) {
  return (
    <article className={`fk-incident${resolved ? " fk-incident--resolved" : ""}`}>
      <div className="fk-incident__top">
        <Badge severity={severity} />
        <span className="fk-incident__id">{id}</span>
      </div>
      <h3 className="fk-incident__title">{href ? <a href={href}>{title}</a> : title}</h3>
      <p className="fk-incident__scope">{scope}</p>
      <div className="fk-incident__bottom">
        <Avatar name={owner} size={24} />
        <span className="fk-incident__when">{when}</span>
      </div>
    </article>
  );
}
