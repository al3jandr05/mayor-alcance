"use client";

import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button, Dropdown, Input, Modal, SegmentedControl, type SelectOption } from "@/components";
import {
  tiposMovimiento,
  usuarioActual,
  type FlujoMovimiento,
  type Movimiento,
  type TipoMovimiento,
} from "@/data/cajaChica";
import { toLocalIso } from "@/lib/format";

const TIPO_OPTIONS: SelectOption<TipoMovimiento>[] = tiposMovimiento.map((t) => ({
  value: t,
  label: t,
}));

export interface RegistrarMovimientoModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (movimiento: Movimiento) => void;
}

export function RegistrarMovimientoModal({ open, onClose, onCreate }: RegistrarMovimientoModalProps) {
  const [detalle, setDetalle] = useState("");
  const [tipo, setTipo] = useState<TipoMovimiento | "">("");
  const [flujo, setFlujo] = useState<FlujoMovimiento>("Egreso");
  const [monto, setMonto] = useState("");
  const [errors, setErrors] = useState<{ detalle?: string; tipo?: string; monto?: string }>({});

  const reset = () => {
    setDetalle("");
    setTipo("");
    setFlujo("Egreso");
    setMonto("");
    setErrors({});
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const numericMonto = Number(monto);
    const nextErrors: { detalle?: string; tipo?: string; monto?: string } = {};
    if (!detalle.trim()) nextErrors.detalle = "Ingresa un motivo.";
    if (!tipo) nextErrors.tipo = "Selecciona un tipo de movimiento.";
    if (!monto || Number.isNaN(numericMonto) || numericMonto <= 0) {
      nextErrors.monto = "Ingresa un monto mayor a 0.";
    }

    if (Object.keys(nextErrors).length > 0 || !tipo) {
      setErrors(nextErrors);
      return;
    }

    onCreate({
      id: `mov-${Date.now()}`,
      detalle: detalle.trim(),
      tipo,
      flujo,
      monto: numericMonto,
      fecha: toLocalIso(new Date()),
      registradoPor: usuarioActual,
    });
    handleClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Registrar movimiento"
      subtitle="Ingresa los detalles del movimiento en caja chica"
      footer={
        <>
          <Button variant="outline" onClick={handleClose}>
            Cancelar
          </Button>
          <Button type="submit" form="form-registrar-movimiento" variant="primary">
            Registrar
          </Button>
        </>
      }
    >
      <form id="form-registrar-movimiento" onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <Input
          label="Motivo"
          variant="filled"
          required
          placeholder="Ej. Pasaje micro de la semana"
          maxLength={140}
          value={detalle}
          onChange={(e) => {
            setDetalle(e.target.value);
            if (errors.detalle) setErrors((p) => ({ ...p, detalle: undefined }));
          }}
          error={errors.detalle}
        />

        <Dropdown
          label="Tipo"
          required
          placeholder="Seleccionar tipo"
          value={tipo}
          options={TIPO_OPTIONS}
          onChange={(val) => {
            setTipo(val);
            if (errors.tipo) setErrors((p) => ({ ...p, tipo: undefined }));
          }}
          hint="Opciones: Pasaje, Insumos, Emergencia"
          error={errors.tipo}
        />

        <SegmentedControl
          label="Tipo de movimiento"
          value={flujo}
          onChange={setFlujo}
          options={[
            { value: "Egreso", label: "Egreso", icon: <ArrowUpRight size={16} /> },
            { value: "Ingreso", label: "Ingreso", icon: <ArrowDownLeft size={16} /> },
          ]}
        />

        <Input
          label="Monto"
          variant="filled"
          required
          type="number"
          min="0.01"
          step="0.01"
          max="999999999"
          placeholder="0.00"
          suffix="Bs."
          value={monto}
          onChange={(e) => {
            setMonto(e.target.value);
            if (errors.monto) setErrors((p) => ({ ...p, monto: undefined }));
          }}
          error={errors.monto}
        />
      </form>
    </Modal>
  );
}
