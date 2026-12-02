import type { ReactNode } from "react";
import styles from "./PageHeader.module.css";

/** Cabecera de pantalla: título grande (50px) + acción principal. */
export function PageHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>{title}</h1>
      {action}
    </header>
  );
}
