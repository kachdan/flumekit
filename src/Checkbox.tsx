import { forwardRef, useEffect, useId, useImperativeHandle, useRef, type InputHTMLAttributes } from "react";
import "./checkbox.css";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** Visible label. Leave out only when the row around it names the box, then pass aria-label. */
  label?: string;
  /** Optional line under the label. */
  description?: string;
  /** Error message. Say what happened and how to fix it. */
  error?: string;
  /** Partly selected, for a select all box. */
  indeterminate?: boolean;
}

/**
 * FlumeKit Checkbox. A native checkbox, styled from tokens: 16px box, mark corner 2,
 * 1px edge, check drawn at 2px with round ends. With a label, the whole row is the target.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, error, indeterminate = false, id, className, disabled, ...rest },
  ref,
) {
  const inner = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inner.current as HTMLInputElement);
  useEffect(() => { if (inner.current) inner.current.indeterminate = indeterminate; }, [indeterminate]);
  const autoId = useId();
  const inputId = id ?? `fk-cb-${autoId}`;
  const descId = description ? `${inputId}-desc` : undefined;
  const errId = error ? `${inputId}-error` : undefined;
  const describedBy = [descId, errId].filter(Boolean).join(" ") || undefined;
  const box = (
    <span className="fk-checkbox__box">
      <input
        ref={inner}
        id={inputId}
        type="checkbox"
        className="fk-checkbox__input"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        disabled={disabled}
        {...rest}
      />
      <svg className="fk-checkbox__mark" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <path className="fk-checkbox__check" d="M4 8.25 6.75 11 12 5" />
        <path className="fk-checkbox__dash" d="M4.5 8h7" />
      </svg>
    </span>
  );
  const classes = ["fk-checkbox", error ? "fk-checkbox--error" : null, disabled ? "fk-checkbox--disabled" : null, className].filter(Boolean).join(" ");
  if (!label) return <span className={classes}>{box}</span>;
  return (
    <div className={classes}>
      <label className="fk-checkbox__row" htmlFor={inputId}>
        {box}
        <span className="fk-checkbox__text">
          <span className="fk-checkbox__label">{label}</span>
          {description ? <span id={descId} className="fk-checkbox__desc">{description}</span> : null}
          {error ? <span id={errId} className="fk-checkbox__error">{error}</span> : null}
        </span>
      </label>
    </div>
  );
});
