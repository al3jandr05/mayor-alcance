"use client";

import { useState, type FormEvent } from "react";
import { Button, Dropdown, Input, Modal, SegmentedControl, type SelectOption } from "@/components";
import type {
  AdelantoPersonal,
  DescuentoPersonal,
  EstadoAdelanto,
  HoraExtraPersonal,
  MiembroPersonal,
} from "@/data/personal";
import { formatBs } from "@/lib/format";
import styles from "../personalDetalle.module.css";

export type TipoRegistroPersonal = "adelanto" | "descuento" | "horas-extra";

export type RegistroPersonalNuevo =
  | { tipo: "adelanto"; registro: AdelantoPersonal }
  | { tipo: "descuento"; registro: DescuentoPersonal }
  | { tipo: "horas-extra"; registro: HoraExtraPersonal };

const MOTIVOS_DESCUENTO: SelectOption<string>[] = [
  { value: "Atraso > 30 min", label: "Atraso > 30 min" },
  { value: "Falta sin aviso", label: "Falta sin aviso" },
  { value: "Otro", label: "Otro" },
];

const TITLES: Record<TipoRegistroPersonal, string> = {
  adelanto: "Registrar adelanto",
  descuento: "Registrar descuento",
  "horas-extra": "Registrar horas extra",
};

interface PersonalRegistroModalProps {
  tipo: TipoRegistroPersonal;
  miembro: MiembroPersonal;
  onClose: () => void;
  onSave: (registro: RegistroPersonalNuevo) => void;
}

export function PersonalRegistroModal({ tipo, miembro, onClose, onSave }: PersonalRegistroModalProps) {
  const [motivo, setMotivo] = useState("");
  const [monto, setMonto] = useState("");
  const [fecha, setFecha] = useState("");
  const [observacion, setObservacion] = useState("");
  const [horas, setHoras] = useState("");
  const [estadoAdelanto, setEstadoAdelanto] = useState<EstadoAdelanto>("pendiente");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const numericAmount = Number(monto);
    const numericHours = Number(horas);
    const nextErrors: Record<string, string> = {};

    if (tipo === "adelanto" && !motivo.trim()) {
      nextErrors.motivo = "Ingresa el motivo del adelanto.";
    }
    if (tipo === "descuento" && !motivo) {
      nextErrors.motivo = "Selecciona un motivo para el descuento.";
    }
    if (tipo === "horas-extra" && !motivo.trim()) {
      nextErrors.motivo = "Ingresa la actividad o proyecto.";
    }
    if (!monto.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      nextErrors.monto = "Ingresa un monto mayor a 0.";
    }
    if (tipo === "horas-extra" && (!horas.trim() || !Number.isFinite(numericHours) || numericHours <= 0)) {
      nextErrors.horas = "Ingresa una cantidad de horas mayor a 0.";
    }
    if (!fecha) nextErrors.fecha = "Selecciona una fecha.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const id = `${tipo}-${Date.now()}`;
    if (tipo === "adelanto") {
      onSave({
        tipo,
        registro: { id, motivo: motivo.trim(), monto: numericAmount, fecha, estado: estadoAdelanto },
      });
    } else if (tipo === "descuento") {
      onSave({
        tipo,
        registro: {
          id,
          motivo,
          monto: numericAmount,
          fecha,
          estado: "aplicado",
          observacion: observacion.trim() || undefined,
        },
      });
    } else {
      onSave({
        tipo,
        registro: {
          id,
          actividad: motivo.trim(),
          horas: numericHours,
          monto: numericAmount,
          fecha,
        },
      });
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={TITLES[tipo]}
      subtitle={`${miembro.nombre} · Sueldo base: ${formatBs(miembro.salarioMensual)}`}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="form-personal-registro" variant="primary">
            {TITLES[tipo]}
          </Button>
        </>
      }
    >
      <form
        id="form-personal-registro"
        onSubmit={handleSubmit}
        noValidate
        style={{ display: "flex", flexDirection: "column", gap: 16 }}
      >
        {tipo === "descuento" ? (
          <Dropdown
            label="Motivo del descuento"
            required
            placeholder="Seleccionar motivo"
            value={motivo}
            options={MOTIVOS_DESCUENTO}
            onChange={(value) => {
              setMotivo(value);
              setErrors((previous) => ({ ...previous, motivo: "" }));
            }}
            error={errors.motivo}
          />
        ) : (
          <Input
            label={tipo === "adelanto" ? "Motivo del adelanto" : "Actividad o proyecto"}
            variant="filled"
            required
            maxLength={120}
            placeholder={tipo === "adelanto" ? "Ej. Adelanto de quincena" : "Ej. Edición de campaña urgente"}
            value={motivo}
            onChange={(event) => {
              setMotivo(event.target.value);
              if (errors.motivo) setErrors((previous) => ({ ...previous, motivo: "" }));
            }}
            error={errors.motivo}
          />
        )}

        <div className={tipo === "horas-extra" ? styles.extraFields : styles.modalFields}>
          {tipo === "horas-extra" && (
            <Input
              label="Cantidad de horas"
              variant="filled"
              required
              type="number"
              min="0.25"
              step="0.25"
              suffix="hrs"
              value={horas}
              onChange={(event) => {
                setHoras(event.target.value);
                if (errors.horas) setErrors((previous) => ({ ...previous, horas: "" }));
              }}
              error={errors.horas}
            />
          )}
          <Input
            label={tipo === "adelanto" ? "Monto" : tipo === "descuento" ? "Monto a descontar" : "Monto total"}
            variant="filled"
            required
            type="number"
            min="0.01"
            step="0.01"
            suffix="Bs."
            value={monto}
            onChange={(event) => {
              setMonto(event.target.value);
              if (errors.monto) setErrors((previous) => ({ ...previous, monto: "" }));
            }}
            error={errors.monto}
          />
          <Input
            label="Fecha"
            className={tipo === "horas-extra" ? styles.fullRow : undefined}
            variant="filled"
            required
            type="date"
            max="9999-12-31"
            value={fecha}
            onChange={(event) => {
              setFecha(event.target.value);
              if (errors.fecha) setErrors((previous) => ({ ...previous, fecha: "" }));
            }}
            error={errors.fecha}
          />
        </div>

        {tipo === "adelanto" && (
          <SegmentedControl
            label="Estado"
            value={estadoAdelanto}
            onChange={setEstadoAdelanto}
            options={[
              { value: "pendiente", label: "Pendiente de descuento" },
              { value: "descontado", label: "Descontado" },
            ]}
          />
        )}

        {tipo === "descuento" && (
          <Input
            label="Observación"
            variant="filled"
            placeholder="Detalle opcional del descuento aplicado..."
            maxLength={240}
            value={observacion}
            onChange={(event) => setObservacion(event.target.value)}
          />
        )}
      </form>
    </Modal>
  );
}
