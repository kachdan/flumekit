import "./toast.css";

export type ToastStatus = "neutral" | "info" | "success" | "warning" | "danger";

export interface ToastProps {
  /** A few words on what happened, like Alert assigned to you. */
  title: string;
  /** Optional second line, the detail or the next step. */
  message?: string;
  /** Neutral, info, success, warning or danger. Shown as an icon on a soft tint, never color alone. */
  status?: ToastStatus;
  /** Optional action, like Undo or Retry. */
  actionLabel?: string;
  onAction?: () => void;
  /** Shows the close button. */
  onClose?: () => void;
}

// Lucide icons, inlined so the toast has no icon dependency.
const paths: Record<ToastStatus, React.ReactNode> = {
  neutral: <><path d="M10.268 21a2 2 0 0 0 3.464 0" /><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" /></>,
  info: <><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></>,
  success: <><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></>,
  warning: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" /></>,
  danger: <><circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" /></>,
};
const Icon = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

/**
 * A card that says something happened, or failed, without stopping anyone.
 * Put toasts inside a ToastRegion, which places them top right, newest on top.
 */
export function Toast({ title, message, status = "neutral", actionLabel, onAction, onClose }: ToastProps) {
  const urgent = status === "warning" || status === "danger";
  return (
    <div className={`fk-toast fk-toast--${status}`} role={urgent ? "alert" : "status"}>
      <span className="fk-toast__mark"><Icon>{paths[status]}</Icon></span>
      <div className="fk-toast__body">
        <p className="fk-toast__title">{title}</p>
        {message && <p className="fk-toast__message">{message}</p>}
        {actionLabel && <button type="button" className="fk-toast__action" onClick={onAction}>{actionLabel}</button>}
      </div>
      {onClose && (
        <button type="button" className="fk-toast__close" aria-label={`Close: ${title}`} onClick={onClose}>
          <Icon><path d="M18 6 6 18" /><path d="m6 6 12 12" /></Icon>
        </button>
      )}
    </div>
  );
}

/** Holds the toasts, top right, 16 from the edges, newest on top, 8 apart. Show at most 3. */
export function ToastRegion({ children, label = "Notifications" }: { children?: React.ReactNode; label?: string }) {
  return <section className="fk-toast-region" aria-label={label}>{children}</section>;
}
