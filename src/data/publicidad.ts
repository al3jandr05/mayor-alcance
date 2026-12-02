/**
 * Datos sintéticos de la pantalla Publicidad.
 * - inversionTotal: presupuesto que el cliente ingresó para la campaña.
 * - costoTotal: lo que realmente cuesta la pauta durante toda su duración.
 * El costo por día se calcula en el front: costoTotal / duración (días).
 */
export type EstadoPublicidad = "Activa" | "En revisión" | "Pausada" | "Finalizada";

export interface Publicidad {
  id: string;
  nombre: string;
  cliente: string;
  inversionTotal: number;
  costoTotal: number;
  /** "YYYY-MM-DD" */
  fechaInicio: string;
  /** "YYYY-MM-DD" */
  fechaCierre: string;
  estado: EstadoPublicidad;
}

export const estadosPublicidad: EstadoPublicidad[] = ["Activa", "En revisión", "Pausada", "Finalizada"];

export const publicidades: Publicidad[] = [
  { id: "pub-001", nombre: "Campaña Día de la Madre", cliente: "Boutique Laura", inversionTotal: 600, costoTotal: 450, fechaInicio: "2026-12-01", fechaCierre: "2026-12-15", estado: "Activa" },
  { id: "pub-002", nombre: "Pauta Facebook Ads Diciembre", cliente: "Restaurante El Sol", inversionTotal: 900, costoTotal: 720, fechaInicio: "2026-12-01", fechaCierre: "2026-12-30", estado: "En revisión" },
  { id: "pub-003", nombre: "Volantes Zona Centro", cliente: "Ferretería Norte", inversionTotal: 300, costoTotal: 250, fechaInicio: "2026-12-02", fechaCierre: "2026-12-08", estado: "Pausada" },
  { id: "pub-004", nombre: "Instagram Reels Navidad", cliente: "Clínica Dental Vida", inversionTotal: 1200, costoTotal: 980, fechaInicio: "2026-11-20", fechaCierre: "2026-12-24", estado: "Activa" },
  { id: "pub-005", nombre: "Black Friday Google Ads", cliente: "Boutique Laura", inversionTotal: 850, costoTotal: 840, fechaInicio: "2026-11-21", fechaCierre: "2026-11-30", estado: "Finalizada" },
  { id: "pub-006", nombre: "Lanzamiento menú de temporada", cliente: "Restaurante El Sol", inversionTotal: 500, costoTotal: 420, fechaInicio: "2026-11-01", fechaCierre: "2026-11-14", estado: "Finalizada" },
  { id: "pub-007", nombre: "TikTok Ads Año Nuevo", cliente: "Clínica Dental Vida", inversionTotal: 700, costoTotal: 620, fechaInicio: "2027-01-02", fechaCierre: "2027-01-31", estado: "En revisión" },
  { id: "pub-008", nombre: "Banner vía pública Enero", cliente: "Ferretería Norte", inversionTotal: 1500, costoTotal: 1350, fechaInicio: "2027-01-05", fechaCierre: "2027-02-04", estado: "En revisión" },
];
