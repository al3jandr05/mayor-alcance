/**
 * Datos sintéticos de la pantalla Caja Chica.
 * Fechas en formato local "YYYY-MM-DDTHH:mm".
 */
export type TipoMovimiento = "Pasaje" | "Insumos" | "Emergencia";
export type FlujoMovimiento = "Egreso" | "Ingreso";

export interface Movimiento {
  id: string;
  detalle: string;
  tipo: TipoMovimiento;
  flujo: FlujoMovimiento;
  monto: number;
  fecha: string;
  registradoPor: string;
}

export const tiposMovimiento: TipoMovimiento[] = ["Pasaje", "Insumos", "Emergencia"];
export const flujosMovimiento: FlujoMovimiento[] = ["Egreso", "Ingreso"];

/** Usuario que registra los movimientos nuevos (hasta tener autenticación real). */
export const usuarioActual = "Dagner Molina";

export const movimientosCajaChica: Movimiento[] = [
  // Octubre 2026
  { id: "mov-001", detalle: "Pasajes visita a clientes zona sur", tipo: "Pasaje", flujo: "Egreso", monto: 35, fecha: "2026-10-08T09:15", registradoPor: "María López" },
  { id: "mov-002", detalle: "Papel y tinta para impresora", tipo: "Insumos", flujo: "Egreso", monto: 180, fecha: "2026-10-14T16:40", registradoPor: "Juan Pérez" },
  { id: "mov-003", detalle: "Reposición fondo de caja chica", tipo: "Insumos", flujo: "Ingreso", monto: 1500, fecha: "2026-10-01T08:30", registradoPor: "Dagner Molina" },

  // Noviembre 2026
  { id: "mov-004", detalle: "Pasaje micro de la semana", tipo: "Pasaje", flujo: "Egreso", monto: 2, fecha: "2026-11-27T14:20", registradoPor: "Dagner Molina" },
  { id: "mov-005", detalle: "Pago por adelantado servicio", tipo: "Emergencia", flujo: "Egreso", monto: 240, fecha: "2026-11-14T12:30", registradoPor: "Juan Pérez" },
  { id: "mov-006", detalle: "Taxi sesión de fotos Boutique Laura", tipo: "Pasaje", flujo: "Egreso", monto: 30, fecha: "2026-11-05T10:05", registradoPor: "Carlos Rojas" },
  { id: "mov-007", detalle: "Baterías para micrófonos", tipo: "Insumos", flujo: "Egreso", monto: 85, fecha: "2026-11-19T11:45", registradoPor: "María López" },

  // Diciembre 2026
  { id: "mov-008", detalle: "Pasajes grabación Restaurante El Sol", tipo: "Pasaje", flujo: "Egreso", monto: 24, fecha: "2026-12-01T08:50", registradoPor: "Carlos Rojas" },
  { id: "mov-009", detalle: "Reparación urgente de router", tipo: "Emergencia", flujo: "Egreso", monto: 215, fecha: "2026-12-01T15:10", registradoPor: "Dagner Molina" },
  { id: "mov-010", detalle: "Material de oficina", tipo: "Insumos", flujo: "Egreso", monto: 250, fecha: "2026-12-02T09:00", registradoPor: "María López" },
  { id: "mov-011", detalle: "Reposición fondo de caja chica", tipo: "Insumos", flujo: "Ingreso", monto: 1200, fecha: "2026-12-01T08:00", registradoPor: "Dagner Molina" },
  { id: "mov-012", detalle: "Pasaje entrega de volantes", tipo: "Pasaje", flujo: "Egreso", monto: 6, fecha: "2026-12-02T08:20", registradoPor: "Juan Pérez" },

  // Enero 2027 (programados)
  { id: "mov-013", detalle: "Pasajes evento de lanzamiento", tipo: "Pasaje", flujo: "Egreso", monto: 60, fecha: "2027-01-10T09:00", registradoPor: "Carlos Rojas" },
  { id: "mov-014", detalle: "Insumos para stand publicitario", tipo: "Insumos", flujo: "Egreso", monto: 320, fecha: "2027-01-12T14:00", registradoPor: "María López" },
];
