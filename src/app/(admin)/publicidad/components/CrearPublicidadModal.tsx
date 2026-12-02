"use client";

import { useState, type FormEvent } from "react";
import { Button, Dropdown, Input, Modal, type SelectOption } from "@/components";
import { clientes } from "@/data/clientes";
import { estadosPublicidad, type EstadoPublicidad, type Publicidad } from "@/data/publicidad";

const CLIENTE_OPTIONS: SelectOption<string>[] = clientes.map((c) => ({
  value: c.nombre,
  label: c.nombre,
}));

const ESTADO_OPTIONS: SelectOption<EstadoPublicidad>[] = estadosPublicidad.map((e) => ({
  value: e,
  label: e,
}));

export interface CrearPublicidadModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (item: Publicidad) => void;
}

export function CrearPublicidadModal({ open, onClose, onCreate }: CrearPublicidadModalProps) {
  const [nombre, setNombre] = useState("");
  const [cliente, setCliente] = useState("");
  const [inversionTotal, setInversionTotal] = useState("");
  const [costoTotal, setCostoTotal] = useState("");
  const [fechaInicio, setFechaInicio] = useState("2026-12-02");
  const [fechaCierre, setFechaCierre] = useState("2026-12-16");
  const [estado, setEstado] = useState<EstadoPublicidad>("Activa");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const reset = () => {
    setNombre("");
    setCliente("");
    setInversionTotal("");
    setCostoTotal("");
    setFechaInicio("2026-12-02");
    setFechaCierre("2026-12-16");
    setEstado("Activa");
    setErrors({});
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const inv = Number(inversionTotal);
    const cos = Number(costoTotal);
    const nextErrors: Record<string, string> = {};

    if (!nombre.trim()) nextErrors.nombre = "Ingresa el nombre de la campaña.";
    if (!cliente) nextErrors.cliente = "Selecciona un cliente.";
    if (!inversionTotal || Number.isNaN(inv) || inv <= 0) nextErrors.inversionTotal = "Ingresa una inversión válida.";
    if (!costoTotal || Number.isNaN(cos) || cos <= 0) nextErrors.costoTotal = "Ingresa un costo válido.";
    if (!fechaInicio) nextErrors.fechaInicio = "Selecciona la fecha de inicio.";
    if (!fechaCierre || fechaCierre < fechaInicio) {
      nextErrors.fechaCierre = "La fecha de cierre debe ser posterior o igual al inicio.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onCreate({
      id: `pub-${Date.now()}`,
      nombre: nombre.trim(),
      cliente,
      inversionTotal: inv,
      costoTotal: cos,
      fechaInicio,
      fechaCierre,
      estado,
    });
    handleClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Crear publicidad"
      subtitle="Registra una nueva campaña o pauta publicitaria"
      footer={
        <>
          <Button variant="outline" onClick={handleClose}>
            Cancelar
          </Button>
          <Button type="submit" form="form-crear-publicidad" variant="primary">
            Registrar
          </Button>
        </>
      }
    >
      <form id="form-crear-publicidad" onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Input
          label="Campaña"
          variant="filled"
          required
          placeholder="Ej. Campaña de Navidad"
          maxLength={100}
          value={nombre}
          onChange={(e) => {
            setNombre(e.target.value);
            if (errors.nombre) setErrors((p) => ({ ...p, nombre: undefined }));
          }}
          error={errors.nombre}
        />

        <Dropdown
          label="Cliente"
          required
          placeholder="Seleccionar cliente"
          value={cliente}
          options={CLIENTE_OPTIONS}
          onChange={(val) => {
            setCliente(val);
            if (errors.cliente) setErrors((p) => ({ ...p, cliente: undefined }));
          }}
          error={errors.cliente}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Input
            label="Inversión total"
            variant="filled"
            required
            type="number"
            min="1"
            step="0.01"
            placeholder="0.00"
            suffix="Bs."
            value={inversionTotal}
            onChange={(e) => {
              setInversionTotal(e.target.value);
              if (errors.inversionTotal) setErrors((p) => ({ ...p, inversionTotal: undefined }));
            }}
            error={errors.inversionTotal}
          />
          <Input
            label="Costo total"
            variant="filled"
            required
            type="number"
            min="1"
            step="0.01"
            placeholder="0.00"
            suffix="Bs."
            value={costoTotal}
            onChange={(e) => {
              setCostoTotal(e.target.value);
              if (errors.costoTotal) setErrors((p) => ({ ...p, costoTotal: undefined }));
            }}
            error={errors.costoTotal}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Input
            label="Fecha de inicio"
            variant="filled"
            required
            type="date"
            max="9999-12-31"
            value={fechaInicio}
            onChange={(e) => {
              setFechaInicio(e.target.value);
              if (errors.fechaInicio) setErrors((p) => ({ ...p, fechaInicio: undefined }));
            }}
            error={errors.fechaInicio}
          />
          <Input
            label="Fecha de cierre"
            variant="filled"
            required
            type="date"
            min={fechaInicio}
            max="9999-12-31"
            value={fechaCierre}
            onChange={(e) => {
              setFechaCierre(e.target.value);
              if (errors.fechaCierre) setErrors((p) => ({ ...p, fechaCierre: undefined }));
            }}
            error={errors.fechaCierre}
          />
        </div>

        <Dropdown
          label="Estado"
          value={estado}
          options={ESTADO_OPTIONS}
          onChange={setEstado}
        />
      </form>
    </Modal>
  );
}
