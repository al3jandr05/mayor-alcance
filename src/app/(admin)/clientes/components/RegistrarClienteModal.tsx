"use client";

import { useState, type FormEvent } from "react";
import { Button, Dropdown, Input, Modal, type SelectOption } from "@/components";
import type { Cliente } from "@/data/clientes";
import { isValidEmail, isValidPhone } from "@/lib/validation";

type TipoContrato = "con-contrato" | "sin-contrato";

const CONTRATO_OPTIONS: SelectOption<TipoContrato>[] = [
  { value: "con-contrato", label: "Con contrato" },
  { value: "sin-contrato", label: "Sin contrato" },
];

export interface RegistrarClienteModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (cliente: Cliente) => void;
}

export function RegistrarClienteModal({ open, onClose, onCreate }: RegistrarClienteModalProps) {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [tipoContrato, setTipoContrato] = useState<TipoContrato>("con-contrato");
  const [plan, setPlan] = useState("Mensual Pro");
  const [montoContrato, setMontoContrato] = useState("4500");
  const [montoPagado, setMontoPagado] = useState("0");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const reset = () => {
    setNombre("");
    setTelefono("");
    setCorreo("");
    setTipoContrato("con-contrato");
    setPlan("Mensual Pro");
    setMontoContrato("4500");
    setMontoPagado("0");
    setErrors({});
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!nombre.trim()) nextErrors.nombre = "Ingresa el nombre del cliente.";
    if (!telefono.trim()) nextErrors.telefono = "Ingresa un número de contacto.";
    else if (!isValidPhone(telefono)) nextErrors.telefono = "Ingresa un número válido (de 7 a 15 dígitos).";
    if (!correo.trim()) nextErrors.correo = "Ingresa un correo.";
    else if (!isValidEmail(correo)) nextErrors.correo = "Ingresa un correo válido.";

    const total = Number(montoContrato);
    const pagado = Number(montoPagado || 0);
    if (tipoContrato === "con-contrato") {
      if (!plan.trim()) nextErrors.plan = "Ingresa el nombre del plan.";
      if (!montoContrato || Number.isNaN(total) || total <= 0) nextErrors.montoContrato = "Monto inválido.";
      if (!montoPagado.trim() || Number.isNaN(pagado) || pagado < 0 || pagado > total) {
        nextErrors.montoPagado = "Debe estar entre 0 y el monto del contrato.";
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onCreate({
      id: `cli-${Date.now()}`,
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      correo: correo.trim(),
      contrato:
        tipoContrato === "con-contrato"
          ? { plan: plan.trim(), montoContrato: total, montoPagado: pagado }
          : null,
    });
    handleClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Registrar cliente"
      subtitle="Ingresa los datos del cliente y su contrato"
      footer={
        <>
          <Button variant="outline" onClick={handleClose}>
            Cancelar
          </Button>
          <Button type="submit" form="form-registrar-cliente" variant="primary">
            Registrar
          </Button>
        </>
      }
    >
      <form id="form-registrar-cliente" onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Input
          label="Nombre o empresa"
          variant="filled"
          required
          placeholder="Ej. Boutique Laura"
          maxLength={100}
          value={nombre}
          onChange={(e) => {
            setNombre(e.target.value);
            if (errors.nombre) setErrors((p) => ({ ...p, nombre: undefined }));
          }}
          error={errors.nombre}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Input
            label="Número"
            variant="filled"
            required
            type="tel"
            placeholder="+591 7000-0000"
            maxLength={20}
            value={telefono}
            onChange={(e) => {
              setTelefono(e.target.value);
              if (errors.telefono) setErrors((p) => ({ ...p, telefono: undefined }));
            }}
            error={errors.telefono}
          />
          <Input
            label="Correo"
            variant="filled"
            required
            type="email"
            placeholder="contacto@empresa.com"
            maxLength={254}
            value={correo}
            onChange={(e) => {
              setCorreo(e.target.value);
              if (errors.correo) setErrors((p) => ({ ...p, correo: undefined }));
            }}
            error={errors.correo}
          />
        </div>

        <Dropdown
          label="Estado de contrato"
          required
          value={tipoContrato}
          options={CONTRATO_OPTIONS}
          onChange={setTipoContrato}
        />

        {tipoContrato === "con-contrato" && (
          <>
            <Input
              label="Plan"
              variant="filled"
              required
              placeholder="Ej. Mensual Pro"
              value={plan}
              onChange={(e) => {
                setPlan(e.target.value);
                if (errors.plan) setErrors((p) => ({ ...p, plan: undefined }));
              }}
              error={errors.plan}
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Input
                label="Monto del contrato"
                variant="filled"
                required
                type="number"
                min="1"
                suffix="Bs."
                value={montoContrato}
                onChange={(e) => {
                  setMontoContrato(e.target.value);
                  if (errors.montoContrato) setErrors((p) => ({ ...p, montoContrato: undefined }));
                }}
                error={errors.montoContrato}
              />
              <Input
                label="Monto pagado"
                variant="filled"
                required
                type="number"
                min="0"
                suffix="Bs."
                value={montoPagado}
                onChange={(e) => {
                  setMontoPagado(e.target.value);
                  if (errors.montoPagado) setErrors((p) => ({ ...p, montoPagado: undefined }));
                }}
                error={errors.montoPagado}
              />
            </div>
          </>
        )}
      </form>
    </Modal>
  );
}
