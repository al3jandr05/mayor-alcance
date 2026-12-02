"use client";

import { Clock, Filter, Plus, Users, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Badge,
  Button,
  ClearFiltersButton,
  DataTable,
  FilterBar,
  FilterSelect,
  PageHeader,
  Pagination,
  StatCard,
  TableCard,
  usePagination,
  type Column,
  type SelectOption,
} from "@/components";
import {
  clientesActivos,
  personal as initialPersonal,
  type EstadoAsistencia,
  type MiembroPersonal,
} from "@/data/personal";
import { formatBs, formatTime } from "@/lib/format";
import { useAdminSearch } from "../../AdminShell";
import styles from "../personal.module.css";
import { PersonalDetalle } from "./PersonalDetalle";
import { MarcarAsistenciaModal } from "./MarcarAsistenciaModal";
import { RegistrarMiembroModal } from "./RegistrarMiembroModal";

const ASISTENCIA_OPTIONS: SelectOption<"todos" | EstadoAsistencia>[] = [
  { value: "todos", label: "Todos" },
  { value: "pendiente", label: "Pendiente" },
  { value: "llego", label: "Llegó" },
  { value: "no-llego", label: "No llegó" },
];

export function PersonalClient() {
  const { query } = useAdminSearch();
  const [items, setItems] = useState<MiembroPersonal[]>(initialPersonal);
  const [asistenciaFilter, setAsistenciaFilter] = useState<"todos" | EstadoAsistencia>("todos");
  const [registroOpen, setRegistroOpen] = useState(false);
  const [markingTarget, setMarkingTarget] = useState<MiembroPersonal | null>(null);
  const [attendanceTime, setAttendanceTime] = useState("");
  const [detailTargetId, setDetailTargetId] = useState<string | null>(null);

  const salariosPendientes = useMemo(() => {
    const pending = items
      .map((miembro) => Math.max(miembro.salarioMensual - miembro.salarioPagado, 0))
      .filter((saldo) => saldo > 0);
    return {
      total: pending.reduce((acc, saldo) => acc + saldo, 0),
      count: pending.length,
    };
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((m) => {
      if (asistenciaFilter !== "todos" && m.asistencia.estado !== asistenciaFilter) return false;
      if (q && !`${m.nombre} ${m.rol} ${m.correo} ${m.telefono}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, asistenciaFilter, query]);

  const { page, setPage, totalPages, pageItems, total } = usePagination(filtered, 6);
  const hasActiveFilters = asistenciaFilter !== "todos";
  const detailTarget = detailTargetId
    ? items.find((miembro) => miembro.id === detailTargetId) ?? null
    : null;

  const openAttendanceModal = (miembro: MiembroPersonal) => {
    setAttendanceTime(formatTime(new Date()));
    setMarkingTarget(miembro);
  };

  const columns: Column<MiembroPersonal>[] = [
    { key: "nombre", header: "Nombre", width: "18%", render: (r) => r.nombre },
    { key: "rol", header: "Rol", width: "17%", render: (r) => r.rol },
    { key: "telefono", header: "Número", width: "15%", render: (r) => r.telefono },
    { key: "correo", header: "Correo", width: "22%", render: (r) => r.correo },
    {
      key: "asistencia",
      header: "Asistencia",
      width: "18%",
      render: (r) => {
        if (r.asistencia.estado === "pendiente") {
          return (
            <button type="button" className={styles.markBtn} onClick={() => openAttendanceModal(r)}>
              <Clock size={13} />
              Marcar asistencia
            </button>
          );
        }
        if (r.asistencia.estado === "llego") {
          return (
            <span className={styles.asistenciaCell}>
              <Badge tone="success">Llegó</Badge>
              {r.asistencia.hora && <span className={styles.asistenciaMeta}>{r.asistencia.hora}</span>}
            </span>
          );
        }
        return (
          <span className={styles.asistenciaCell}>
            <Badge tone="danger">No llegó</Badge>
            {r.asistencia.detalle && <span className={styles.asistenciaMeta}>{r.asistencia.detalle}</span>}
          </span>
        );
      },
    },
    {
      key: "detalle",
      header: "",
      width: "10%",
      align: "right",
      render: (r) => (
        <button type="button" className={styles.detailBtn} onClick={() => setDetailTargetId(r.id)}>
          Detalle →
        </button>
      ),
    },
  ];

  if (detailTarget) {
    return (
      <PersonalDetalle
        miembro={detailTarget}
        onBack={() => setDetailTargetId(null)}
        onUpdate={(updated) =>
          setItems((previous) =>
            previous.map((miembro) => (miembro.id === updated.id ? updated : miembro)),
          )
        }
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Personal"
        action={
          <Button variant="secondary" icon={<Plus size={16} aria-hidden="true" />} onClick={() => setRegistroOpen(true)}>
            Registrar Miembro
          </Button>
        }
      />

      <section className={styles.kpis} aria-label="Resumen de personal">
        <StatCard
          title="Clientes Activos"
          value={`${clientesActivos} activos`}
          icon={<Users size={16} color="var(--color-success)" />}
          tone="success"
          footnote={`Atendidos por ${items.length} miembros del personal`}
        />
        <StatCard
          title="Salarios por Pagar"
          value={formatBs(salariosPendientes.total)}
          icon={<Wallet size={16} color="var(--color-warning)" />}
          tone="warning"
          footnote={`${salariosPendientes.count} miembros con saldo salarial pendiente`}
        />
      </section>

      <TableCard
        title="Listado de Personal"
        subtitle="Miembros de la empresa, contacto y registro de asistencia"
        actions={
          <FilterBar>
            <FilterSelect
              icon={<Filter size={14} aria-hidden="true" />}
              label="Asistencia"
              value={asistenciaFilter}
              options={ASISTENCIA_OPTIONS}
              onChange={(v) => {
                setAsistenciaFilter(v);
                setPage(1);
              }}
            />
            <ClearFiltersButton
              onClick={() => {
                setAsistenciaFilter("todos");
                setPage(1);
              }}
              disabled={!hasActiveFilters}
            />
          </FilterBar>
        }
      >
        <DataTable columns={columns} rows={pageItems} getRowKey={(r) => r.id} minWidth={820} />
      </TableCard>

      <Pagination
        page={page}
        totalPages={totalPages}
        shown={pageItems.length}
        total={total}
        onPageChange={setPage}
      />

      <RegistrarMiembroModal
        open={registroOpen}
        onClose={() => setRegistroOpen(false)}
        onCreate={(nuevo) => {
          setItems((prev) => [nuevo, ...prev]);
          setPage(1);
        }}
      />

      {markingTarget && (
        <MarcarAsistenciaModal
          key={markingTarget.id}
          miembro={markingTarget}
          initialTime={attendanceTime}
          onClose={() => setMarkingTarget(null)}
          onSave={(id, asistencia) =>
            setItems((prev) => prev.map((m) => (m.id === id ? { ...m, asistencia } : m)))
          }
        />
      )}
    </>
  );
}
