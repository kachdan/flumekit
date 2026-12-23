import { useId } from "react";
import "./switch.css";

export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "role"> {
  label: React.ReactNode;
  description?: React.ReactNode;
}

/** For settings that take effect right away. Use a Checkbox when changes wait for Save. */
export function Switch({ label, description, id, className, ...rest }: SwitchProps) {
  const auto = useId();
  const inputId = id ?? auto;
  const descId = description ? `${inputId}-desc` : undefined;
  return (
    <label className={["fk-switch", className].filter(Boolean).join(" ")} htmlFor={inputId}>
      <span className="fk-switch__text">
        <span className="fk-switch__label">{label}</span>
        {description && <span className="fk-switch__desc" id={descId}>{description}</span>}
      </span>
      <input {...rest} id={inputId} type="checkbox" role="switch" className="fk-switch__input" aria-describedby={descId} />
    </label>
  );
}
