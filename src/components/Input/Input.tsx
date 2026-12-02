"use client";

import clsx from "clsx";
import { Eye, EyeOff } from "lucide-react";
import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import styles from "./Input.module.css";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  /** default → fondo blanco (login) · filled → fondo gris claro (modales/formularios) */
  variant?: "default" | "filled";
  /** Texto/elemento a la derecha del campo, ej. "Bs." */
  suffix?: ReactNode;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, variant = "default", suffix, error, hint, required, type = "text", id, className, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={clsx(styles.field, className)}>
      {label && (
        <label htmlFor={inputId}         className={styles.label}>
          {label}
          {required && " *"}
        </label>
      )}
      <div className={clsx(styles.control, styles[variant], error && styles.hasError)}>
        <input
          ref={ref}
          id={inputId}
          type={isPassword && showPassword ? "text" : type}
          required={required}
          aria-invalid={!!error}
          aria-describedby={error || hint ? `${inputId}-msg` : undefined}
          className={clsx(styles.input, isPassword && !showPassword && styles.password)}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            className={clsx(styles.toggle, showPassword && styles.toggleActive)}
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={showPassword}
          >
            {showPassword
              ? <EyeOff size={16} aria-hidden="true" />
              : <Eye size={16} aria-hidden="true" />}
          </button>
        )}
        {suffix && !isPassword && <span className={styles.suffix}>{suffix}</span>}
      </div>
      {(error || hint) && (
        <p id={`${inputId}-msg`} className={error ? styles.error : styles.hint}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
});
