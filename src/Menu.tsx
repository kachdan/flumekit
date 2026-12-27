import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import "./menu.css";

export interface MenuItem {
  id: string;
  label: string;
  /** Present on checkable items. The menu stays open while people tick several. */
  checked?: boolean;
  danger?: boolean;
  disabled?: boolean;
}

export interface MenuProps {
  /** What the button says. */
  label: React.ReactNode;
  /** Accessible name when the label is an icon or very short. */
  ariaLabel?: string;
  items: MenuItem[];
  onSelect: (id: string) => void;
  /** Class for the trigger button, so it can look like a select, a ghost button, and so on. */
  buttonClassName?: string;
  align?: "start" | "end";
}

/** A button that opens a short list of actions or checkable options. Arrow keys move, Escape closes and returns focus. */
export function Menu({ label, ariaLabel, items, onSelect, buttonClassName, align = "start" }: MenuProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const enabled = items.map((it, i) => (it.disabled ? -1 : i)).filter((i) => i >= 0);

  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => { if (!list.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, [open]);
  // Keep the list on screen: if it would run past either edge, slide it back in.
  const [shift, setShift] = useState(0);
  const [up, setUp] = useState(false);
  useLayoutEffect(() => {
    if (!open || !list.current) { setShift(0); setUp(false); return; }
    const place = () => {
      const el = list.current; if (!el) return;
      el.style.translate = "0px";
      const r = el.getBoundingClientRect(), gap = 8;
      // Room is the screen, narrowed by any parent that clips what spills out of it.
      let lo = 0, hi = document.documentElement.clientWidth, top = 0, bottom = window.innerHeight;
      for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
        const s = getComputedStyle(n); if (s.overflowX === "visible") continue;
        const b = n.getBoundingClientRect(); lo = Math.max(lo, b.left); hi = Math.min(hi, b.right);
        if (s.overflowY !== "visible") { top = Math.max(top, b.top); bottom = Math.min(bottom, b.bottom); }
      }
      let dx = 0;
      if (r.right > hi - gap) dx = hi - gap - r.right;
      if (r.left + dx < lo + gap) dx = lo + gap - r.left;
      el.style.translate = "";
      setShift(Math.round(dx));
      // Opens down. Flips up only when it would be cut off below and there is room above.
      const t = btn.current!.getBoundingClientRect(), need = r.height + gap;
      setUp(t.bottom + need > bottom && t.top - need >= top);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open]);
  useEffect(() => { if (open) list.current?.querySelectorAll<HTMLElement>("[role^=menuitem]")[active]?.focus(); }, [open, active]);

  const close = (refocus = true) => { setOpen(false); if (refocus) btn.current?.focus(); };
  const openAt = (i: number) => { setActive(i); setOpen(true); };
  const step = (d: number) => { const pos = enabled.indexOf(active); setActive(enabled[(pos + d + enabled.length) % enabled.length]); };
  const pick = (it: MenuItem) => { if (it.disabled) return; onSelect(it.id); if (it.checked === undefined) close(); };

  return (
    <div className={`fk-menu fk-menu--${align}`}>
      <button ref={btn} type="button" className={buttonClassName ?? "fk-menu__button"} aria-haspopup="menu" aria-expanded={open}
        aria-controls={open ? id : undefined} aria-label={ariaLabel}
        onClick={() => (open ? close(false) : openAt(enabled[0] ?? 0))}
        onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); openAt(enabled[0] ?? 0); } if (e.key === "ArrowUp") { e.preventDefault(); openAt(enabled[enabled.length - 1] ?? 0); } }}>
        {label}
      </button>
      {open && (
        <div ref={list} id={id} role="menu" className={`fk-menu__list${up ? " fk-menu__list--up" : ""}`} style={shift ? { translate: `${shift}px 0` } : undefined}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); step(1); }
            else if (e.key === "ArrowUp") { e.preventDefault(); step(-1); }
            else if (e.key === "Home") { e.preventDefault(); setActive(enabled[0]); }
            else if (e.key === "End") { e.preventDefault(); setActive(enabled[enabled.length - 1]); }
            else if (e.key === "Escape") { e.preventDefault(); close(); }
            else if (e.key === "Tab") close(false);
          }}>
          {items.map((it, i) => (
            <button key={it.id} type="button" tabIndex={i === active ? 0 : -1}
              role={it.checked === undefined ? "menuitem" : "menuitemcheckbox"} aria-checked={it.checked}
              aria-disabled={it.disabled || undefined}
              className={`fk-menu__item${it.danger ? " fk-menu__item--danger" : ""}`}
              onClick={() => pick(it)} onMouseEnter={() => !it.disabled && setActive(i)}>
              {it.checked !== undefined && (
                <span className="fk-menu__check" aria-hidden="true">
                  {it.checked && <svg viewBox="0 0 16 16"><path d="M4 8.25 6.75 11 12 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                </span>
              )}
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
