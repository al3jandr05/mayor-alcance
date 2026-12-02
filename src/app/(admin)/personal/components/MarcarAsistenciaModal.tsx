"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button, Input, Modal, SegmentedControl } from "@/components";
import type { Asistencia, MiembroPersonal } from "@/data/personal";

export interface MarcarAsistenciaModalProps {
  miembro: MiembroPersonal;
  initialTime: string;
  onClose: () => void;
  onSave: (miembroId: string, asistencia: Asistencia) => void;
}

export function MarcarAsistenciaModal({ miembro, initialTime, onClose, onSave }: MarcarAsistenciaModalProps) {
  const [estado, setEstado] = useState<"llego" | "no-llego">("llego");
  const [hora, setHora] = useState(initialTime);
  const [detalle, setDetalle] = useState("> 30 min");
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (estado === "llego" && !hora) {
      setError("Ingresa la hora de llegada.");
      return;
    }
    if (estado === "no-llego" && !detalle.trim()) {
      setError("Ingresa una observación.");
      return;
    }
    setError("");
    onSave(
      miembro.id,
      estado === "llego"
        ? { estado: "llego", hora }
        : { estado: "no-llego", detalle: detalle.trim() },
    );
    onClose();
  };

  return (
    <Modal
      open={!!miembro}
      onClose={onClose}
      title="Marcar asistencia"
      subtitle={`${miembro.nombre} · ${miembro.rol}`}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="form-marcar-asistencia" variant="primary">
            Guardar
          </Button>
        </>
      }
    >
      <form id="form-marcar-asistencia" onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <SegmentedControl
          label="Estado de asistencia"
          value={estado}
          onChange={(value) => {
            setEstado(value);
            setError("");
          }}
          options={[
            { value: "llego", label: "Llegó", icon: <CheckCircle2 size={16} /> },
            { value: "no-llego", label: "No llegó", icon: <XCircle size={16} /> },
          ]}
        />

        {estado === "llego" ? (
          <Input
            label="Hora de llegada"
            variant="filled"
            required
            type="time"
            value={hora}
            onChange={(e) => {
              setHora(e.target.value);
              if (error) setError("");
            }}
            error={error || undefined}
          />
        ) : (
          <Input
            label="Observación"
            variant="filled"
            required
            placeholder="Ej. > 30 min"
            maxLength={100}
            value={detalle}
            onChange={(e) => {
              setDetalle(e.target.value);
              if (error) setError("");
            }}
            error={error || undefined}
          />
        )}
      </form>
    </Modal>
  );
}
