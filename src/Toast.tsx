import "./toast.css";

export interface ToastProps {
  /** The message. Empty hides the toast. */
  message: string;
  /** Optional one-word action, like Undo. */
  actionLabel?: string;
  onAction?: () => void;
}

/** A short note that something happened, bottom right, read out by screen readers. Comes in at 300ms, leaves at 200ms. */
export function Toast({ message, actionLabel, onAction }: ToastProps) {
  return (
    <div className="fk-toast" data-on={message ? true : undefined}>
      <span role="status">{message}</span>
      {message && actionLabel && <button type="button" className="fk-toast__action" onClick={onAction}>{actionLabel}</button>}
    </div>
  );
}
