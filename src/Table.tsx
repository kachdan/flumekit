import { useLayoutEffect, useRef } from "react";
import "./table.css";

export type RowState = "default" | "selected" | "quiet";

/**
 * Table shell. Compose cells with Badge, Status, Meter, Avatar and Checkbox.
 * On narrow screens each row becomes a card: the main cell on top, every other cell
 * labeled with its column name, so nothing gets squeezed or cut off.
 * Mark the main cell with className "fk-table__primary"; without it the first cell that
 * isn't a checkbox is used.
 */
export function Table({ caption, children, stack = true }: { caption: string; children: React.ReactNode; stack?: boolean }) {
  const ref = useRef<HTMLTableElement>(null);
  useLayoutEffect(() => {
    const t = ref.current;
    if (!t || !stack) return;
    const heads = Array.from(t.querySelectorAll("thead th")).map((th) => th.textContent?.trim() ?? "");
    const isCheck = (c: Element) => !!c.querySelector('input[type="checkbox"]') && !(c.textContent ?? "").trim();
    t.querySelectorAll("thead th").forEach((th) => th.classList.toggle("fk-table__check", isCheck(th)));
    t.querySelectorAll("tbody tr").forEach((tr) => {
      const cells = Array.from(tr.children);
      if (cells.length === 1) return; // empty state rows
      const marked = cells.some((c) => c.classList.contains("fk-table__primary"));
      let primarySet = marked;
      cells.forEach((c, i) => {
        if (isCheck(c)) { c.classList.add("fk-table__check"); return; }
        if (!primarySet) { c.classList.add("fk-table__primary"); primarySet = true; return; }
        if (!c.classList.contains("fk-table__primary") && heads[i]) c.setAttribute("data-label", heads[i]);
      });
    });
  });
  return (
    <table ref={ref} className={`fk-table${stack ? " fk-table--stack" : ""}`}>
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
