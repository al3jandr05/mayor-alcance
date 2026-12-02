import clsx from "clsx";
import type { ReactElement, ReactNode } from "react";
import type { Tone } from "../types";
import styles from "./StatCard.module.css";

export interface StatCardProps {
  title: string;
  value: ReactNode;
  /** Ícono de la librería instalada (16px). */
  icon: ReactElement;
  tone: Tone;
  footnote?: ReactNode;
  footnoteTone?: Tone;
  /** Contenido adicional a la derecha (ej. mini resúmenes). */
  aside?: ReactNode;
  size?: "md" | "lg";
}

export function StatCard({ title, value, icon, tone, footnote, footnoteTone, aside, size = "md" }: StatCardProps) {
  return (
    <article className={clsx(styles.card, aside && styles.withAside)}>
      <div className={styles.main}>
        <div className={styles.header}>
          <span className={clsx(styles.badge, styles[`bg-${tone}`], styles[`text-${tone}`])}>
            {icon}
          </span>
          <h3 className={clsx(styles.title, styles[`text-${tone}`])}>{title}</h3>
        </div>
        <p className={clsx(styles.value, size === "lg" && styles.valueLg)}>{value}</p>
        {footnote && (
          <p className={clsx(styles.footnote, styles[`text-${footnoteTone ?? tone}`])}>{footnote}</p>
        )}
      </div>
      {aside}
    </article>
  );
}

/** Mini-resumen gris usado a la derecha de una StatCard. */
export function StatChip({ label, value, tone }: { label: string; value: ReactNode; tone: Tone }) {
  return (
    <div className={styles.chip}>
      <span className={styles.chipLabel}>{label}</span>
      <span className={clsx(styles.chipValue, styles[`text-${tone}`])}>{value}</span>
    </div>
  );
}
