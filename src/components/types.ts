export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  /** Texto secundario que se muestra en el menú (ej. "Noviembre 2026"). */
  description?: string;
}

export type Tone = "success" | "danger" | "warning" | "info" | "neutral";
