import { useEffect, useId, useRef } from "react";
import "./dialog.css";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** One line under the title. */
  description?: React.ReactNode;
  children?: React.ReactNode;
  /** Buttons, the main action last. */
  footer?: React.ReactNode;
  size?: "sm" | "md";
  /** Row keeps the buttons side by side. Stacked makes them full width, main action on top. On phones they always stack. */
  actions?: "row" | "stacked";
}

/**
 * A modal for one focused task, like creating something or confirming a destructive action.
 * Built on the native dialog element, so focus stays inside, Escape closes, and focus returns to what opened it.
 */
export function Dialog({ open, onClose, title, description, children, footer, size = "sm", actions = "row" }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId(); const descId = useId();
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className={`fk-dialog fk-dialog--${size} fk-dialog--${actions}`} aria-labelledby={titleId} aria-describedby={description ? descId : undefined}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="fk-dialog__panel">
        <h2 id={titleId} className="fk-dialog__title">{title}</h2>
        {description && <p id={descId} className="fk-dialog__desc">{description}</p>}
        {children && <div className="fk-dialog__body">{children}</div>}
        {footer && <div className="fk-dialog__footer">{footer}</div>}
      </div>
    </dialog>
  );
}
