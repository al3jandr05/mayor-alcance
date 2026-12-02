/**
 * Utilidades de formato compartidas (moneda, fechas).
 */

export const MONTHS = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

export const MONTHS_SHORT = MONTHS.map((m) => m.slice(0, 3));

/** 1200 -> "1.200", 30.5 -> "30,5" */
export function formatNumber(value: number, maxDecimals = 2): string {
  const factor = 10 ** maxDecimals;
  const rounded = Math.round(Math.abs(value) * factor) / factor;
  const [intPart, decPart] = rounded.toString().split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${value < 0 ? "-" : ""}${grouped}${decPart ? `,${decPart}` : ""}`;
}

export function formatBs(value: number, maxDecimals = 2): string {
  return `${formatNumber(value, maxDecimals)} Bs.`;
}

/**
 * Interpreta "YYYY-MM-DD" o "YYYY-MM-DDTHH:mm" siempre en hora local
 * (evita el desfase UTC de `new Date("YYYY-MM-DD")`).
 */
export function parseDate(value: string): Date {
  const [datePart, timePart = "00:00"] = value.split("T");
  const [y, m, d] = datePart.split("-").map(Number);
  const [hh, mm] = timePart.split(":").map(Number);
  return new Date(y, m - 1, d, hh || 0, mm || 0);
}

const pad = (n: number) => n.toString().padStart(2, "0");

/** "15 Dic 2026" */
export function formatDate(value: string | Date): string {
  const d = typeof value === "string" ? parseDate(value) : value;
  return `${pad(d.getDate())} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

/** "27 Nov 2026 - 14:20" */
export function formatDateTime(value: string | Date): string {
  const d = typeof value === "string" ? parseDate(value) : value;
  return `${formatDate(d)} - ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** "14:20" */
export function formatTime(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Serializa un Date local como "YYYY-MM-DDTHH:mm" */
export function toLocalIso(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Días entre dos fechas, contando ambos extremos (1 Dic → 15 Dic = 15 días). */
export function daysBetweenInclusive(start: string, end: string): number {
  const ms = parseDate(end).getTime() - parseDate(start).getTime();
  return Math.max(1, Math.round(ms / 86_400_000) + 1);
}

/** Variación porcentual redondeada, o null si no hay base de comparación. */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return Math.round(((current - previous) / previous) * 100);
}
