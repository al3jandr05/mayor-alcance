/**
 * Datos sintéticos de la pantalla Personal.
 */
export type EstadoAsistencia = "pendiente" | "llego" | "no-llego";
export type DiaSemana =
  | "Lunes"
  | "Martes"
  | "Miércoles"
  | "Jueves"
  | "Viernes"
  | "Sábado"
  | "Domingo";
export type EstadoAdelanto = "pendiente" | "descontado";
export type EstadoDescuento = "pendiente" | "aplicado";

export interface Asistencia {
  estado: EstadoAsistencia;
  /** "HH:mm" cuando llegó */
  hora?: string;
  /** Detalle adicional, ej. "> 30 min" */
  detalle?: string;
}

export interface HorarioDia {
  dia: DiaSemana;
  trabaja: boolean;
  horaEntrada: string;
  horaSalida: string;
}

export interface AdelantoPersonal {
  id: string;
  motivo: string;
  monto: number;
  fecha: string;
  estado: EstadoAdelanto;
}

export interface DescuentoPersonal {
  id: string;
  motivo: string;
  monto: number;
  fecha: string;
  estado: EstadoDescuento;
  observacion?: string;
}

export interface HoraExtraPersonal {
  id: string;
  actividad: string;
  horas: number;
  monto: number;
  fecha: string;
}

export interface MiembroPersonal {
  id: string;
  nombre: string;
  rol: string;
  telefono: string;
  correo: string;
  salarioMensual: number;
  salarioPagado: number;
  asistencia: Asistencia;
  horarioSemanal: HorarioDia[];
  adelantos: AdelantoPersonal[];
  descuentos: DescuentoPersonal[];
  horasExtra: HoraExtraPersonal[];
}

export const clientesActivos = 4;

export function crearHorarioSemanal(): HorarioDia[] {
  return [
    { dia: "Lunes", trabaja: true, horaEntrada: "09:00", horaSalida: "18:00" },
    { dia: "Martes", trabaja: true, horaEntrada: "09:00", horaSalida: "18:00" },
    { dia: "Miércoles", trabaja: true, horaEntrada: "09:00", horaSalida: "18:00" },
    { dia: "Jueves", trabaja: true, horaEntrada: "09:00", horaSalida: "18:00" },
    { dia: "Viernes", trabaja: true, horaEntrada: "09:00", horaSalida: "18:00" },
    { dia: "Sábado", trabaja: true, horaEntrada: "09:00", horaSalida: "13:00" },
    { dia: "Domingo", trabaja: false, horaEntrada: "", horaSalida: "" },
  ];
}

export const personal: MiembroPersonal[] = [
  {
    id: "per-001",
    nombre: "Dagner Molina",
    rol: "Editor de Video",
    telefono: "+591 7100-2233",
    correo: "dagner@mayoralcance.com",
    salarioMensual: 3200,
    salarioPagado: 2500,
    asistencia: { estado: "pendiente" },
    horarioSemanal: crearHorarioSemanal(),
    adelantos: [
      { id: "adv-001", motivo: "Adelanto quincena", monto: 250, fecha: "2026-11-25", estado: "pendiente" },
      { id: "adv-002", motivo: "Emergencia médica", monto: 150, fecha: "2026-11-10", estado: "descontado" },
    ],
    descuentos: [
      {
        id: "des-001",
        motivo: "Atraso > 30 min (x2)",
        monto: 80,
        fecha: "2026-11-18",
        estado: "aplicado",
      },
      { id: "des-002", motivo: "Falta sin aviso", monto: 40, fecha: "2026-11-04", estado: "aplicado" },
    ],
    horasExtra: [
      { id: "hex-001", actividad: "Edición evento cliente", horas: 4, monto: 110, fecha: "2026-11-22" },
      { id: "hex-002", actividad: "Cobertura pauta noche", horas: 2, monto: 60, fecha: "2026-11-12" },
    ],
  },
  {
    id: "per-002",
    nombre: "María López",
    rol: "Community Manager",
    telefono: "+591 7211-4455",
    correo: "maria@mayoralcance.com",
    salarioMensual: 4000,
    salarioPagado: 4000,
    asistencia: { estado: "llego", hora: "08:54" },
    horarioSemanal: crearHorarioSemanal(),
    adelantos: [],
    descuentos: [],
    horasExtra: [],
  },
  {
    id: "per-003",
    nombre: "Juan Pérez",
    rol: "Diseñador Gráfico",
    telefono: "+591 7322-6677",
    correo: "juan@mayoralcance.com",
    salarioMensual: 3800,
    salarioPagado: 3000,
    asistencia: { estado: "no-llego", detalle: "> 30 min" },
    horarioSemanal: crearHorarioSemanal(),
    adelantos: [],
    descuentos: [],
    horasExtra: [],
  },
  {
    id: "per-004",
    nombre: "Carlos Rojas",
    rol: "Media Buyer",
    telefono: "+591 7433-8899",
    correo: "carlos@mayoralcance.com",
    salarioMensual: 4200,
    salarioPagado: 2500,
    asistencia: { estado: "llego", hora: "09:12" },
    horarioSemanal: crearHorarioSemanal(),
    adelantos: [],
    descuentos: [],
    horasExtra: [],
  },
];
