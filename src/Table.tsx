import "./table.css";

export type RowState = "default" | "selected" | "quiet";

/** Table shell. Compose cells with Badge, Status, Meter, Avatar and Checkbox. */
export function Table({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <table className="fk-table">
      <caption className="fk-table__caption">{caption}</caption>
      {children}
    </table>
  );
}

export function TableRow({ state = "default", children, ...rest }: { state?: RowState } & React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr {...rest} className={`fk-table__row fk-table__row--${state}`} aria-selected={state === "selected" ? true : undefined}>
      {children}
    </tr>
  );
}
