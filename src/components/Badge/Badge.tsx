import clsx from "clsx";
import type { ReactNode } from "react";
import type { Tone } from "../types";
import styles from "./Badge.module.css";

/** Pastilla de estado (ej. "Llegó", "No llegó"). */
export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={clsx(styles.badge, styles[tone])}>{children}</span>;
}

/** Texto coloreado por estado, sin fondo (ej. "Activa", "En revisión"). */
export function StatusText({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={clsx(styles.text, styles[`text-${tone}`])}>{children}</span>;
}
