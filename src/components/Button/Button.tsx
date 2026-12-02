"use client";

import clsx from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * primary   → acción principal oscura (Ingresar, Registrar)
   * secondary → botón de cabecera de pantalla (Registrar Movimiento, Crear Publicidad)
   * outline   → acción secundaria (Cancelar)
   * ghost     → acción terciaria pequeña (Limpiar filtros)
   */
  variant?: ButtonVariant;
  icon?: ReactNode;
  iconPosition?: "start" | "end";
  fullWidth?: boolean;
}

export function Button({
  variant = "primary",
  icon,
  iconPosition = "start",
  fullWidth,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={clsx(styles.button, styles[variant], fullWidth && styles.fullWidth, className)}
      {...rest}
    >
      {icon && iconPosition === "start" && <span className={styles.icon}>{icon}</span>}
      {children}
      {icon && iconPosition === "end" && <span className={styles.icon}>{icon}</span>}
    </button>
  );
}
