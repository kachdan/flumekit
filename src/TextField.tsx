import { forwardRef, useId, type InputHTMLAttributes } from "react";
import "./textfield.css";

export type TextFieldSize = "sm" | "md" | "lg";

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Always visible. A placeholder is never the label. */
  label: string;
  /** Short help under the label's field, for format or limits. */
  hint?: string;
  /** Error message. Say what happened and how to fix it. Turns the field into its error state. */
  error?: string;
  /** Adds "(optional)" to the label. Fields are required by default, so only the exceptions are marked. */
  optional?: boolean;
  /** Height: sm 32px, md 40px, lg 48px. Same heights as Button, so they line up in a row. */
  size?: TextFieldSize;
}

/**
 * FlumeKit TextField: label, field, hint and error as one piece, so they are always wired together.
 * A native <input>, labelled by <label>, with hint and error linked through aria-describedby.
 * Every value comes from FlumeKit tokens, matching the Figma component.
 */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, hint, error, optional, size = "md", id, className, disabled, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? `fk-tf-${autoId}`;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  const classes = ["fk-field", `fk-field--${size}`, error ? "fk-field--error" : null, disabled ? "fk-field--disabled" : null, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes}>
      <label className="fk-field__label" htmlFor={inputId}>
        {label}
        {optional ? <span className="fk-field__optional"> (optional)</span> : null}
      </label>
      <input
        ref={ref}
        id={inputId}
        className="fk-field__input"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        disabled={disabled}
        {...rest}
      />
      {hint ? <p id={hintId} className="fk-field__hint">{hint}</p> : null}
      {error ? (
        <p id={errorId} className="fk-field__error">
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 4.75v3.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="8" cy="11" r="0.9" fill="currentColor" />
          </svg>
          {error}
        </p>
      ) : null}
    </div>
  );
});
