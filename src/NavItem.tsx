import "./navitem.css";

export interface NavItemProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  icon?: React.ReactNode;
  /** The page this link points to is the one on screen. */
  current?: boolean;
  /** Optional count, like open alerts. */
  count?: number;
}

/** One link in the side navigation. The current page gets the soft violet wash. */
export function NavItem({ icon, current = false, count, children, className, ...rest }: NavItemProps) {
  return (
    <a {...rest} aria-current={current ? "page" : undefined} className={["fk-nav-item", className].filter(Boolean).join(" ")}>
      {icon && <span className="fk-nav-item__icon" aria-hidden="true">{icon}</span>}
      <span className="fk-nav-item__label">{children}</span>
      {count !== undefined && <span className="fk-nav-item__count">{count}</span>}
    </a>
  );
}
