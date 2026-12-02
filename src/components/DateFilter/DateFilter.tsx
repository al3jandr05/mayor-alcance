"use client";

import { ArrowLeft, ArrowRight, CalendarDays, Layers, type LucideIcon } from "lucide-react";
import { getMonthName, type MonthFilterValue } from "./monthRange";
import styles from "./DateFilter.module.css";

export interface DateFilterProps {
  value: MonthFilterValue;
  onChange: (value: MonthFilterValue) => void;
  /** Fecha de referencia ("hoy") para calcular los meses. */
  referenceDate: Date;
}

const PERIOD_OPTIONS: { value: MonthFilterValue; label: string; icon: LucideIcon }[] = [
  { value: "anterior", label: "Mes anterior", icon: ArrowLeft },
  { value: "actual", label: "Este mes", icon: CalendarDays },
  { value: "siguiente", label: "Mes siguiente", icon: ArrowRight },
  { value: "todos", label: "Todos los meses", icon: Layers },
];

/**
 * Selector de período en línea para tablas.
 */
export function DateFilter({ value, onChange, referenceDate }: DateFilterProps) {
  const shortMonth = getMonthName(value, referenceDate, true);

  return (
    <div className={styles.period} role="group" aria-label="Filtrar por mes">
      {PERIOD_OPTIONS.map(({ value: option, label, icon: Icon }) => (
        <button
          key={option}
          type="button"
          className={`${styles.option} ${value === option ? styles.active : ""}`}
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          <Icon size={15} aria-hidden="true" />
          <span>{label}</span>
          {value === option && shortMonth && <span className={styles.month}>{shortMonth}</span>}
        </button>
      ))}
    </div>
  );
}
