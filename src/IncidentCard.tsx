import { Badge, type Severity } from "./Badge";
import { Avatar } from "./Avatar";
import "./incidentcard.css";

export interface IncidentCardProps {
  id: string;
  title: string;
  severity: Severity;
  scope: string;
  /** Person who owns it. Leave out for Unassigned or Auto, and set ownerLabel. */
  owner?: string;
  /** Shown in place of the avatar when there is no owner, like Unassigned or Auto. */
  ownerLabel?: string;
  when: string;
  resolved?: boolean;
  href?: string;
  /** Opens the incident, when it opens in place rather than at a link. */
  onOpen?: () => void;
}

/** One incident on the board. Resolved cards fade so open work stands out. */
export function IncidentCard({ id, title, severity, scope, owner, ownerLabel = "Unassigned", when, resolved = false, href, onOpen }: IncidentCardProps) {
  return (
    <article className={`fk-incident${resolved ? " fk-incident--resolved" : ""}`}>
      <div className="fk-incident__top">
        <Badge severity={severity} />
        <span className="fk-incident__id">{id}</span>
      </div>
      <h3 className="fk-incident__title">{onOpen ? <button type="button" onClick={onOpen}>{title}</button> : href ? <a href={href}>{title}</a> : title}</h3>
      <p className="fk-incident__scope">{scope}</p>
      <div className="fk-incident__bottom">
        {owner ? <Avatar name={owner} size={24} /> : <span className="fk-incident__owner">{ownerLabel}</span>}
        <span className="fk-incident__when">{when}</span>
      </div>
    </article>
  );
}
