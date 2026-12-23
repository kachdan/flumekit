import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import "./button.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual weight. Primary for the one main action on a screen. Danger for destructive actions like Delete. */
  variant?: ButtonVariant;
  /** Height: sm 32px, md 40px, lg 48px. */
  size?: ButtonSize;
  /** Optional icon before the label. Decorative, so it is hidden from screen readers. */
  icon?: ReactNode;
  children: ReactNode;
}

/**
 * FlumeKit Button. A native <button>, so keyboard, focus and screen readers work by default.
 * Colors, spacing, radius and type all come from FlumeKit tokens, matching the Figma component.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", icon, type = "button", className, children, ...rest },
  ref,
) {
  const classes = ["fk-button", `fk-button--${variant}`, `fk-button--${size}`, className].filter(Boolean).join(" ");
  return (
    <button ref={ref} type={type} className={classes} {...rest}>
      {icon ? <span className="fk-button__icon" aria-hidden="true">{icon}</span> : null}
      {children}
    </button>
  );
});
