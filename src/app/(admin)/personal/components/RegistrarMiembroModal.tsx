"use client";

import { useState, type FormEvent } from "react";
import { Button, Input, Modal } from "@/components";
import { crearHorarioSemanal, type MiembroPersonal } from "@/data/personal";
import { isValidEmail, isValidPhone } from "@/lib/validation";

export interface RegistrarMiembroModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (miembro: MiembroPersonal) => void;
}

export function RegistrarMiembroModal({ open, onClose, onCreate }: RegistrarMiembroModalProps) {
  const [nombre, setNombre] = useState("");
  const [rol, setRol] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [salarioMensual, setSalarioMensual] = useState("");
  const [salarioPagado, setSalarioPagado] = useState("0");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const reset = () => {
    setNombre("");
    setRol("");
    setTelefono("");
    setCorreo("");
    setSalarioMensual("");
    setSalarioPagado("0");
    setErrors({});
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!nombre.trim()) nextErrors.nombre = "Ingresa el nombre completo.";
    if (!rol.trim()) nextErrors.rol = "Ingresa el rol o cargo.";
    if (!telefono.trim()) nextErrors.telefono = "Ingresa un número de contacto.";
    else if (!isValidPhone(telefono)) nextErrors.telefono = "Ingresa un número válido (de 7 a 15 dígitos).";
    if (!correo.trim()) nextErrors.correo = "Ingresa un correo.";
    else if (!isValidEmail(correo)) nextErrors.correo = "Ingresa un correo válido.";
    const montoSalario = Number(salarioMensual);
    const montoPagado = Number(salarioPagado);
    if (!salarioMensual.trim() || !Number.isFinite(montoSalario) || montoSalario <= 0) {
      nextErrors.salarioMensual = "Ingresa un salario mensual mayor a 0.";
    }
    if (!salarioPagado.trim() || !Number.isFinite(montoPagado) || montoPagado < 0) {
      nextErrors.salarioPagado = "Ingresa un monto pagado válido.";
    } else if (Number.isFinite(montoSalario) && montoSalario > 0 && montoPagado > montoSalario) {
      nextErrors.salarioPagado = "El pago no puede superar el salario mensual.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onCreate({
      id: `per-${Date.now()}`,
      nombre: nombre.trim(),
      rol: rol.trim(),
      telefono: telefono.trim(),
      correo: correo.trim(),
      salarioMensual: montoSalario,
      salarioPagado: montoPagado,
      asistencia: { estado: "pendiente" },
      horarioSemanal: crearHorarioSemanal(),
      adelantos: [],
      descuentos: [],
      horasExtra: [],
    });
    handleClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Registrar miembro"
      subtitle="Agrega un integrante al equipo de Mayor Alcance"
      footer={
        <>
          <Button variant="outline" onClick={handleClose}>
            Cancelar
          </Button>
          <Button type="submit" form="form-registrar-miembro" variant="primary">
            Registrar
          </Button>
        </>
      }
    >
      <form id="form-registrar-miembro" onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Input
          label="Nombre completo"
          variant="filled"
          required
          placeholder="Ej. Ana Mendoza"
          maxLength={100}
          value={nombre}
          onChange={(e) => {
            setNombre(e.target.value);
            if (errors.nombre) setErrors((p) => ({ ...p, nombre: undefined }));
          }}
          error={errors.nombre}
        />
        <Input
          label="Rol"
          variant="filled"
          required
          placeholder="Ej. Community Manager"
          maxLength={80}
          value={rol}
          onChange={(e) => {
            setRol(e.target.value);
            if (errors.rol) setErrors((p) => ({ ...p, rol: undefined }));
          }}
          error={errors.rol}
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
            placeholder="nombre@mayoralcance.com"
            maxLength={254}
            value={correo}
            onChange={(e) => {
              setCorreo(e.target.value);
              if (errors.correo) setErrors((p) => ({ ...p, correo: undefined }));
            }}
            error={errors.correo}
          />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Input
            label="Salario mensual"
            variant="filled"
            required
            type="number"
            min="0.01"
            step="0.01"
            suffix="Bs."
            value={salarioMensual}
            onChange={(e) => {
              setSalarioMensual(e.target.value);
              setErrors((previous) => ({
                ...previous,
                salarioMensual: undefined,
                salarioPagado: undefined,
              }));
            }}
            error={errors.salarioMensual}
          />
          <Input
            label="Salario pagado"
            variant="filled"
            required
            type="number"
            min="0"
            step="0.01"
            suffix="Bs."
            value={salarioPagado}
            onChange={(e) => {
              setSalarioPagado(e.target.value);
              if (errors.salarioPagado) {
                setErrors((previous) => ({ ...previous, salarioPagado: undefined }));
              }
            }}
            error={errors.salarioPagado}
          />
        </div>
      </form>
    </Modal>
  );
}
