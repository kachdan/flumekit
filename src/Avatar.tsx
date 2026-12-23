import "./avatar.css";

export type AvatarSize = 24 | 32 | 48;

export interface AvatarProps {
  /** Full name. Used for the initials and the accessible name. */
  name: string;
  size?: AvatarSize;
  /** Set true when the name is already written next to it. */
  decorative?: boolean;
}

function initials(name: string) {
  const p = name.trim().split(/\s+/);
  return ((p[0]?.[0] ?? "") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
}

export function Avatar({ name, size = 32, decorative = false }: AvatarProps) {
  return (
    <span
      className={`fk-avatar fk-avatar--${size}`}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative || undefined}
    >
      {initials(name)}
    </span>
  );
}
