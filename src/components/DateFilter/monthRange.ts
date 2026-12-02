import { MONTHS, MONTHS_SHORT } from "@/lib/format";
import type { SelectOption } from "../types";

/**
 * Filtro de fechas por mes, relativo a una fecha de referencia (hoy).
 */
export type MonthFilterValue = "anterior" | "actual" | "siguiente" | "todos";

export const DEFAULT_MONTH_FILTER: MonthFilterValue = "actual";

const OFFSETS: Record<Exclude<MonthFilterValue, "todos">, number> = {
  anterior: -1,
  actual: 0,
  siguiente: 1,
};

const LABELS: Record<MonthFilterValue, string> = {
  anterior: "Mes anterior",
  actual: "Este mes",
  siguiente: "Mes siguiente",
  todos: "Todos los meses",
};

export interface MonthRange {
  /** Inicio del mes (incluido) */
  start: Date;
  /** Inicio del mes siguiente (excluido) */
  end: Date;
}

export function getMonthRange(value: MonthFilterValue, reference: Date): MonthRange | null {
  if (value === "todos") return null;
  const start = new Date(reference.getFullYear(), reference.getMonth() + OFFSETS[value], 1);
  const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
  return { start, end };
}

/** Rango del mes inmediatamente anterior al rango dado (para comparativas). */
export function getPreviousRange(range: MonthRange): MonthRange {
  const start = new Date(range.start.getFullYear(), range.start.getMonth() - 1, 1);
  return { start, end: range.start };
}

export function isInRange(date: Date, range: MonthRange | null): boolean {
  if (!range) return true;
  return date >= range.start && date < range.end;
}

/** ¿Un periodo [start, end] se cruza con el mes seleccionado? (campañas, contratos…) */
export function overlapsRange(start: Date, end: Date, range: MonthRange | null): boolean {
  if (!range) return true;
  return start < range.end && end >= range.start;
}

export function isDateInMonthFilter(date: Date, value: MonthFilterValue, reference: Date) {
  return isInRange(date, getMonthRange(value, reference));
}

export function getMonthName(value: MonthFilterValue, reference: Date, short = false): string | undefined {
  const range = getMonthRange(value, reference);
  if (!range) return undefined;
  const names = short ? MONTHS_SHORT : MONTHS;
  return `${names[range.start.getMonth()]} ${range.start.getFullYear()}`;
}

export function getMonthFilterOptions(reference: Date): SelectOption<MonthFilterValue>[] {
  return (Object.keys(LABELS) as MonthFilterValue[]).map((value) => ({
    value,
    label: LABELS[value],
    description: getMonthName(value, reference),
  }));
}

export function getMonthFilterLabel(value: MonthFilterValue): string {
  return LABELS[value];
}
