"use client";

import { RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "../Button/Button";
import styles from "./FilterBar.module.css";

/** Contenedor horizontal de filtros (gap 10px como en Figma). */
export function FilterBar({ children }: { children: ReactNode }) {
  return <div className={styles.bar}>{children}</div>;
}

/** Botón "Limpiar" para restablecer filtros. */
export function ClearFiltersButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <Button
      variant="ghost"
      onClick={onClick}
      disabled={disabled}
      icon={<RotateCcw size={14} aria-hidden="true" />}
    >
      Limpiar
    </Button>
  );
}
