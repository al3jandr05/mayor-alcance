/**
 * Datos sintéticos de la pantalla Clientes.
 * El estado de pago se calcula en el front: montoPagado / montoContrato.
 */
export interface Contrato {
  plan: string;
  montoContrato: number;
  montoPagado: number;
  /** "YYYY-MM-DD" */
  proximoPago?: string;
}

export interface Cliente {
  id: string;
  nombre: string;
  telefono: string;
  correo: string;
  contrato: Contrato | null;
}

export interface ServicioCliente {
  id: string;
  nombre: string;
  descripcion: string;
  cantidad: number;
  unidad: string;
  frecuencia: string;
  tipo: "incluido" | "adicional";
}

export interface EtapaPagoCliente {
  id: string;
  nombre: string;
  servicio: string;
  monto: number;
  fechaEstimada: string;
  estado: "cobrado" | "pendiente";
}

export interface DetalleCliente {
  clienteDesde: string;
  rubro: string;
  numeroContrato: string;
  nombreContrato: string;
  descripcionContrato: string;
  duracionMeses: number;
  fechaInicio: string;
  fechaFin: string;
  renovacionAutomatica: boolean;
  servicios: ServicioCliente[];
  etapasPago: EtapaPagoCliente[];
}

export const resumenClientes = {
  /** Variación de ingresos respecto al mes anterior (%) */
  variacionMensual: 12,
};

export const clientes: Cliente[] = [
  { id: "cli-001", nombre: "Boutique Laura", telefono: "+591 7123-4567", correo: "contacto@boutiquelaura.com", contrato: { plan: "Mensual Pro", montoContrato: 6500, montoPagado: 4000, proximoPago: "2026-10-05" } },
  { id: "cli-002", nombre: "Restaurante El Sol", telefono: "+591 7654-3210", correo: "admin@elsol.bo", contrato: { plan: "Pauta + Redes", montoContrato: 6000, montoPagado: 4200, proximoPago: "2026-12-10" } },
  { id: "cli-003", nombre: "Clínica Dental Vida", telefono: "+591 7201-8899", correo: "info@clinicavida.com", contrato: { plan: "Básico", montoContrato: 3000, montoPagado: 1200, proximoPago: "2026-12-05" } },
  { id: "cli-004", nombre: "Ferretería Norte", telefono: "+591 7890-1122", correo: "ventas@ferreterianorte.bo", contrato: null },
  { id: "cli-005", nombre: "Gimnasio Fuerza Total", telefono: "+591 7345-6789", correo: "hola@fuerzatotal.bo", contrato: { plan: "Mensual Pro", montoContrato: 4500, montoPagado: 600, proximoPago: "2026-12-03" } },
  { id: "cli-006", nombre: "Librería El Saber", telefono: "+591 7012-3344", correo: "contacto@elsaber.bo", contrato: { plan: "Básico", montoContrato: 3000, montoPagado: 3000 } },
];

export const detallesClientes: Record<string, DetalleCliente> = {
  "cli-001": {
    clienteDesde: "Ago 2026",
    rubro: "Moda",
    numeroContrato: "CTR-2026-014",
    nombreContrato: "Contrato Mensual Redes + Pauta Pro",
    descripcionContrato:
      "Gestión integral de contenido para Instagram y Facebook, incluyendo producción y edición de videos semanales, diseño de historias y publicaciones, configuración de pautas en Meta Ads y reporte mensual de resultados.",
    duracionMeses: 6,
    fechaInicio: "2026-08-01",
    fechaFin: "2027-01-31",
    renovacionAutomatica: true,
    servicios: [
      {
        id: "srv-001",
        nombre: "Edición de video",
        descripcion: "Reels y TikToks editados con subtítulos y colorización",
        cantidad: 4,
        unidad: "videos",
        frecuencia: "Por mes",
        tipo: "incluido",
      },
      {
        id: "srv-002",
        nombre: "Historia de Instagram",
        descripcion: "Historias diseñadas para promociones, lanzamientos y encuestas",
        cantidad: 20,
        unidad: "historias",
        frecuencia: "Por mes",
        tipo: "incluido",
      },
      {
        id: "srv-003",
        nombre: "Diseño de publicaciones",
        descripcion: "Carruseles y piezas gráficas para Instagram y Facebook",
        cantidad: 12,
        unidad: "posts",
        frecuencia: "Por mes",
        tipo: "incluido",
      },
      {
        id: "srv-004",
        nombre: "Gestión de pauta Meta Ads",
        descripcion: "Configuración, segmentación y optimización semanal de anuncios",
        cantidad: 1,
        unidad: "campaña",
        frecuencia: "Por mes",
        tipo: "adicional",
      },
    ],
    etapasPago: [
      {
        id: "pay-001",
        nombre: "Etapa 1 · Inicio de contrato",
        servicio: "Edición de video + Historias IG",
        monto: 2000,
        fechaEstimada: "2026-08-05",
        estado: "cobrado",
      },
      {
        id: "pay-002",
        nombre: "Etapa 2 · Entrega mes 2",
        servicio: "Diseño de posts + Meta Ads",
        monto: 2000,
        fechaEstimada: "2026-09-05",
        estado: "cobrado",
      },
      {
        id: "pay-003",
        nombre: "Etapa 3 · Entrega mes 3",
        servicio: "Paquete completo mensual",
        monto: 1500,
        fechaEstimada: "2026-10-05",
        estado: "pendiente",
      },
      {
        id: "pay-004",
        nombre: "Etapa 4 · Cierre campaña",
        servicio: "Reporte final + Pauta cierre",
        monto: 1000,
        fechaEstimada: "2026-11-05",
        estado: "pendiente",
      },
    ],
  },
};

export function crearDetalleCliente(cliente: Cliente): DetalleCliente {
  const contrato = cliente.contrato;
  const montoTotal = contrato?.montoContrato ?? 0;
  const montoPagado = Math.min(contrato?.montoPagado ?? 0, montoTotal);
  const etapasPago: EtapaPagoCliente[] = [];

  if (montoPagado > 0) {
    etapasPago.push({
      id: `${cliente.id}-pago-1`,
      nombre: "Etapa 1 · Pago recibido",
      servicio: `Plan ${contrato?.plan ?? ""}`,
      monto: montoPagado,
      fechaEstimada: "2026-08-05",
      estado: "cobrado",
    });
  }
  if (montoTotal > montoPagado) {
    etapasPago.push({
      id: `${cliente.id}-pago-2`,
      nombre: "Etapa 2 · Saldo pendiente",
      servicio: `Plan ${contrato?.plan ?? ""}`,
      monto: montoTotal - montoPagado,
      fechaEstimada: contrato?.proximoPago ?? "2026-12-30",
      estado: "pendiente",
    });
  }

  return {
    clienteDesde: "Ene 2026",
    rubro: "Servicios",
    numeroContrato: contrato ? `CTR-2026-${cliente.id.slice(-3)}` : "",
    nombreContrato: contrato ? `Contrato ${contrato.plan}` : "",
    descripcionContrato: contrato
      ? "Servicios de marketing digital y gestión de contenido acordados con el cliente."
      : "",
    duracionMeses: contrato ? 6 : 0,
    fechaInicio: "2026-01-01",
    fechaFin: "2026-06-30",
    renovacionAutomatica: true,
    servicios: [],
    etapasPago,
  };
}
