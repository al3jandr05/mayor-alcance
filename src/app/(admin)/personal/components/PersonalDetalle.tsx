"use client";

import { ArrowLeft, Clock3, Pencil, Plus, Save } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Button, type Tone } from "@/components";
import {
  type AdelantoPersonal,
  type DescuentoPersonal,
  type HoraExtraPersonal,
  type HorarioDia,
  type MiembroPersonal,
} from "@/data/personal";
import { formatBs, formatDate } from "@/lib/format";
import styles from "../personalDetalle.module.css";
import { PersonalRegistroModal, type RegistroPersonalNuevo, type TipoRegistroPersonal } from "./PersonalRegistroModal";

interface PersonalDetalleProps {
  miembro: MiembroPersonal;
  onBack: () => void;
  onUpdate: (miembro: MiembroPersonal) => void;
}

function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

export function PersonalDetalle({ miembro, onBack, onUpdate }: PersonalDetalleProps) {
  const [editandoHorario, setEditandoHorario] = useState(false);
  const [horarioDraft, setHorarioDraft] = useState<HorarioDia[]>(miembro.horarioSemanal);
  const [tipoRegistro, setTipoRegistro] = useState<TipoRegistroPersonal | null>(null);

  const totales = useMemo(() => {
    const adelantos = miembro.adelantos.reduce((total, item) => total + item.monto, 0);
    const descuentos = miembro.descuentos
      .filter((item) => item.estado === "aplicado")
      .reduce((total, item) => total + item.monto, 0);
    const horasExtra = miembro.horasExtra.reduce((total, item) => total + item.monto, 0);

    return {
      adelantos,
      descuentos,
      horasExtra,
      neto: miembro.salarioMensual + horasExtra - adelantos - descuentos,
    };
  }, [miembro]);
  const horarioInvalido = horarioDraft.some(
    (day) =>
      day.trabaja &&
      (!day.horaEntrada || !day.horaSalida || day.horaSalida <= day.horaEntrada),
  );

  const setDay = (dayName: HorarioDia["dia"], update: Partial<HorarioDia>) => {
    setHorarioDraft((current) =>
      current.map((day) => (day.dia === dayName ? { ...day, ...update } : day)),
    );
  };

  const toggleWorkingDay = (day: HorarioDia) => {
    setDay(day.dia, {
      trabaja: !day.trabaja,
      horaEntrada: day.trabaja ? "" : day.horaEntrada || "09:00",
      horaSalida: day.trabaja ? "" : day.horaSalida || "18:00",
    });
  };

  const saveSchedule = () => {
    if (horarioInvalido) return;

    onUpdate({ ...miembro, horarioSemanal: horarioDraft });
    setEditandoHorario(false);
  };

  const saveRegistration = (registration: RegistroPersonalNuevo) => {
    if (registration.tipo === "adelanto") {
      onUpdate({ ...miembro, adelantos: [...miembro.adelantos, registration.registro] });
    } else if (registration.tipo === "descuento") {
      onUpdate({ ...miembro, descuentos: [...miembro.descuentos, registration.registro] });
    } else {
      onUpdate({ ...miembro, horasExtra: [...miembro.horasExtra, registration.registro] });
    }
    setTipoRegistro(null);
  };

  return (
    <div className={styles.detail}>
      <Button variant="ghost" icon={<ArrowLeft size={15} />} onClick={onBack} className={styles.backButton}>
        Volver a Personal
      </Button>

      <h1 className={styles.pageTitle}>{miembro.nombre}</h1>

      <section className={styles.profile} aria-label={`Resumen de ${miembro.nombre}`}>
        <div className={styles.avatar} aria-hidden="true">
          {initials(miembro.nombre)}
        </div>
        <div className={styles.profileInfo}>
          <div className={styles.nameAndRole}>
            <strong>{miembro.nombre}</strong>
            <Badge tone="neutral">{miembro.rol}</Badge>
          </div>
          <p>
            {miembro.telefono} <span aria-hidden="true">·</span> {miembro.correo}
          </p>
        </div>
        <div className={styles.salarySummary}>
          <div className={styles.salaryBox}>
            <span>Sueldo base</span>
            <strong>{formatBs(miembro.salarioMensual)}</strong>
          </div>
          <div className={`${styles.salaryBox} ${styles.netSalary}`}>
            <span>Neto a pagar (est.)</span>
            <strong>{formatBs(totales.neto)}</strong>
          </div>
        </div>
      </section>

      <section className={styles.scheduleCard} aria-labelledby="schedule-title">
        <header className={styles.sectionHeader}>
          <div className={styles.sectionTitle}>
            <Clock3 size={15} aria-hidden="true" />
            <h2 id="schedule-title">Horario semanal (Entrada y Salida)</h2>
            <span>· Edición directa por día</span>
          </div>
          <div className={styles.scheduleActions}>
            {editandoHorario ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    setHorarioDraft(miembro.horarioSemanal);
                    setEditandoHorario(false);
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  variant="primary"
                  icon={<Save size={14} />}
                  onClick={saveSchedule}
                  disabled={horarioInvalido}
                >
                  Guardar horario
                </Button>
              </>
            ) : (
              <Button
                variant="primary"
                icon={<Pencil size={14} />}
                onClick={() => setEditandoHorario(true)}
              >
                Editar horario
              </Button>
            )}
          </div>
        </header>

        <div className={styles.scheduleGrid}>
          {horarioDraft.map((day) => (
            <article
              key={day.dia}
              className={`${styles.dayCard} ${!day.trabaja ? styles.dayOff : ""}`}
            >
              <div className={styles.dayHeader}>
                <strong>{day.dia}</strong>
                {editandoHorario ? (
                  <label className={styles.workingToggle}>
                    <input
                      type="checkbox"
                      checked={day.trabaja}
                      onChange={() => toggleWorkingDay(day)}
                      aria-label={`Trabaja ${day.dia}`}
                    />
                    <span>Trabaja</span>
                  </label>
                ) : null}
              </div>
              {day.trabaja ? (
                <div className={styles.timeFields}>
                  <label className={styles.timeRow}>
                    <span>Ent:</span>
                    <input
                      type="time"
                      value={day.horaEntrada}
                      disabled={!editandoHorario}
                      onChange={(event) => setDay(day.dia, { horaEntrada: event.target.value })}
                      aria-label={`Entrada ${day.dia}`}
                    />
                  </label>
                  <label className={styles.timeRow}>
                    <span>Sal:</span>
                    <input
                      type="time"
                      value={day.horaSalida}
                      disabled={!editandoHorario}
                      onChange={(event) => setDay(day.dia, { horaSalida: event.target.value })}
                      aria-label={`Salida ${day.dia}`}
                    />
                  </label>
                </div>
              ) : (
                <p className={styles.restDescription}>Descanso</p>
              )}
            </article>
          ))}
        </div>
        {editandoHorario && horarioInvalido && (
          <p className={styles.scheduleError}>
            Revisa las horas: la salida debe ser posterior a la entrada.
          </p>
        )}
      </section>

      <section className={styles.recordsGrid} aria-label="Movimientos de salario">
        <RecordCard
          title="Adelantos"
          total={totales.adelantos}
          tone="warning"
          kind="adelanto"
          records={miembro.adelantos}
          onRegister={() => setTipoRegistro("adelanto")}
        />
        <RecordCard
          title="Descuentos"
          total={totales.descuentos}
          tone="danger"
          kind="descuento"
          records={miembro.descuentos}
          onRegister={() => setTipoRegistro("descuento")}
        />
        <RecordCard
          title="Horas Extra"
          total={totales.horasExtra}
          tone="success"
          kind="horas-extra"
          records={miembro.horasExtra}
          onRegister={() => setTipoRegistro("horas-extra")}
        />
      </section>

      {tipoRegistro && (
        <PersonalRegistroModal
          tipo={tipoRegistro}
          miembro={miembro}
          onClose={() => setTipoRegistro(null)}
          onSave={saveRegistration}
        />
      )}
    </div>
  );
}

type RegistroLista =
  | AdelantoPersonal
  | DescuentoPersonal
  | HoraExtraPersonal;

function RecordCard({
  title,
  total,
  tone,
  kind,
  records,
  onRegister,
}: {
  title: string;
  total: number;
  tone: Tone;
  kind: TipoRegistroPersonal;
  records: RegistroLista[];
  onRegister: () => void;
}) {
  return (
    <article className={styles.recordCard}>
      <header className={styles.recordHeader}>
        <div>
          <h2>{title}</h2>
          <strong className={styles[`total-${tone}`]}>
            {tone === "success" ? "+" : ""}
            {formatBs(total)}
          </strong>
        </div>
        <Button variant="primary" icon={<Plus size={14} />} onClick={onRegister}>
          Registrar
        </Button>
      </header>
      <div className={styles.recordList}>
        {records.length === 0 ? (
          <p className={styles.emptyRecords}>No hay registros en este periodo.</p>
        ) : (
          records.map((record) => (
            <RecordItem key={record.id} record={record} tone={tone} kind={kind} />
          ))
        )}
      </div>
    </article>
  );
}

function RecordItem({
  record,
  tone,
  kind,
}: {
  record: RegistroLista;
  tone: Tone;
  kind: TipoRegistroPersonal;
}) {
  if ("actividad" in record) {
    return (
      <div className={styles.recordItem}>
        <div className={styles.recordCopy}>
          <strong>{record.actividad}</strong>
          <span>{formatDate(record.fecha)}</span>
        </div>
        <div className={styles.recordValue}>
          <strong className={styles[`total-${tone}`]}>+{formatBs(record.monto)}</strong>
          <span className={styles.extraHours}>{record.horas} horas</span>
        </div>
      </div>
    );
  }

  if ("motivo" in record) {
    const status =
      record.estado === "descontado"
        ? "Descontado"
        : record.estado === "aplicado"
          ? "Aplicado"
          : "Pendiente";
    const statusTone = status === "Aplicado" || status === "Descontado" ? "success" : "warning";
    return (
      <div className={styles.recordItem}>
        <div className={styles.recordCopy}>
          <strong>{record.motivo}</strong>
          <span>{formatDate(record.fecha)}</span>
        </div>
        <div className={styles.recordValue}>
          <strong className={styles[`total-${tone}`]}>
            {kind === "descuento" ? "-" : ""}
            {formatBs(record.monto)}
          </strong>
          <Badge tone={statusTone}>{status}</Badge>
        </div>
      </div>
    );
  }

  return null;
}
