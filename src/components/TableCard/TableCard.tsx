import type { ReactNode } from "react";
import styles from "./TableCard.module.css";

export interface TableCardProps {
  title: string;
  subtitle?: string;
  /** Filtros a la derecha del título. */
  actions?: ReactNode;
  children: ReactNode;
}

/** Tarjeta blanca contenedora de listados (título, subtítulo, filtros y tabla). */
export function TableCard({ title, subtitle, actions, children }: TableCardProps) {
  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <div className={styles.titles}>
          <h2 className={styles.title}>{title}</h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {actions}
      </header>
      <div className={styles.body}>{children}</div>
    </section>
  );
}
