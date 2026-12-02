"use client";

import { Filter, Plus, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Button,
  ClearFiltersButton,
  DataTable,
  FilterBar,
  FilterSelect,
  PageHeader,
  Pagination,
  ProgressBar,
  StatCard,
  StatChip,
  StatusText,
  TableCard,
  usePagination,
  type Column,
  type SelectOption,
} from "@/components";
import {
  clientes as initialClientes,
  crearDetalleCliente,
  detallesClientes as initialDetalles,
  resumenClientes,
  type Cliente,
  type DetalleCliente,
} from "@/data/clientes";
import { formatBs } from "@/lib/format";
import { useAdminSearch } from "../../AdminShell";
import styles from "../clientes.module.css";
import { ClienteDetalle } from "./ClienteDetalle";
import { RegistrarClienteModal } from "./RegistrarClienteModal";

type ContratoFilter = "todos" | "con-contrato" | "sin-contrato";

const CONTRATO_OPTIONS: SelectOption<ContratoFilter>[] = [
  { value: "todos", label: "Todos" },
  { value: "con-contrato", label: "Con contrato" },
  { value: "sin-contrato", label: "Sin contrato" },
];

function ClientSummary({ cliente }: { cliente: Cliente }) {
  const contrato = cliente.contrato;

  if (!contrato) {
    return (
      <div className={styles.clientCell}>
        <span className={styles.clientName}>{cliente.nombre}</span>
        <StatusText tone="neutral">Sin contrato</StatusText>
      </div>
    );
  }

  return (
    <div className={styles.clientCell}>
      <div className={styles.clientHeading}>
        <span className={styles.clientName}>{cliente.nombre}</span>
        <StatusText tone={contrato.plan === "Básico" ? "info" : "success"}>
          Con contrato · {contrato.plan}
        </StatusText>
      </div>
    </div>
  );
}

function ClientPaymentSummary({ cliente }: { cliente: Cliente }) {
  const contrato = cliente.contrato;
  if (!contrato) return null;

  const saldoPendiente = Math.max(contrato.montoContrato - contrato.montoPagado, 0);
  const porcentaje = contrato.montoContrato > 0
    ? Math.max(0, Math.min(100, Math.round((contrato.montoPagado / contrato.montoContrato) * 100)))
    : 0;
  return (
    <div className={styles.paymentCell}>
      <div className={styles.paymentAmounts}>
        <span className={`${styles.paymentItem} ${styles.total}`}>
          <span className={styles.paymentLabel}>Total</span>
          <strong>{formatBs(contrato.montoContrato)}</strong>
        </span>
        <span className={`${styles.paymentItem} ${styles.paid}`}>
          <span className={styles.paymentLabel}>Cancelado</span>
          <strong>{formatBs(contrato.montoPagado)}</strong>
        </span>
        <span className={`${styles.paymentItem} ${styles.pending}`}>
          <span className={styles.paymentLabel}>Falta por pagar</span>
          <strong>{formatBs(saldoPendiente)}</strong>
        </span>
      </div>
      <ProgressBar
        value={porcentaje}
        tone="success"
        remainderTone="warning"
        label={`Pago de ${cliente.nombre}: total ${formatBs(contrato.montoContrato)}, cancelado ${formatBs(contrato.montoPagado)}, pendiente ${formatBs(saldoPendiente)}`}
      />
    </div>
  );
}

export function ClientesClient() {
  const { query } = useAdminSearch();
  const [items, setItems] = useState<Cliente[]>(initialClientes);
  const [detailItems, setDetailItems] = useState<Record<string, DetalleCliente>>(initialDetalles);
  const [contratoFilter, setContratoFilter] = useState<ContratoFilter>("todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedClienteId, setSelectedClienteId] = useState<string | null>(null);

  const summary = useMemo(() => {
    const conContrato = items.filter((c) => c.contrato !== null);
    const sinContrato = items.length - conContrato.length;
    const totalIngresos = conContrato.reduce((acc, c) => acc + (c.contrato?.montoPagado ?? 0), 0);
    return { conContrato: conContrato.length, sinContrato, totalIngresos };
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((c) => {
      if (contratoFilter === "con-contrato" && !c.contrato) return false;
      if (contratoFilter === "sin-contrato" && c.contrato) return false;
      if (q && !`${c.nombre} ${c.correo} ${c.telefono} ${c.contrato?.plan ?? ""}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [items, contratoFilter, query]);

  const { page, setPage, totalPages, pageItems, total } = usePagination(filtered, 6);
  const hasActiveFilters = contratoFilter !== "todos";
  const selectedCliente = selectedClienteId
    ? items.find((cliente) => cliente.id === selectedClienteId) ?? null
    : null;
  const selectedDetail = selectedCliente
    ? detailItems[selectedCliente.id] ?? crearDetalleCliente(selectedCliente)
    : null;

  const columns: Column<Cliente>[] = [
    { key: "nombre", header: "Cliente", width: "38%", render: (r) => <ClientSummary cliente={r} /> },
    { key: "telefono", header: "Número", width: "18%", render: (r) => r.telefono },
    { key: "correo", header: "Correo", width: "28%", render: (r) => r.correo },
    {
      key: "detalle",
      header: "Detalle",
      width: "16%",
      render: (r) => (
        <button type="button" className={styles.detailBtn} onClick={() => setSelectedClienteId(r.id)}>
          Ver detalle →
        </button>
      ),
    },
  ];

  if (selectedCliente && selectedDetail) {
    return (
      <ClienteDetalle
        cliente={selectedCliente}
        detalle={selectedDetail}
        onBack={() => setSelectedClienteId(null)}
        onUpdateCliente={(updatedCliente) => {
          setItems((previous) =>
            previous.map((cliente) => (cliente.id === updatedCliente.id ? updatedCliente : cliente)),
          );
        }}
        onUpdateDetalle={(updatedDetail) => {
          setDetailItems((previous) => ({ ...previous, [selectedCliente.id]: updatedDetail }));
        }}
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Clientes"
        action={
          <Button variant="secondary" icon={<Plus size={16} aria-hidden="true" />} onClick={() => setModalOpen(true)}>
            Registrar Cliente
          </Button>
        }
      />

      <StatCard
        title="Ingresos de Clientes"
        value={formatBs(summary.totalIngresos)}
        icon={<TrendingUp size={16} aria-hidden="true" />}
        tone="success"
        size="lg"
        footnote={`+${resumenClientes.variacionMensual}% respecto al mes anterior · ${summary.conContrato} clientes activos`}
        aside={
          <div className={styles.asideChips}>
            <StatChip label="Con contrato vigente" value={`${summary.conContrato} clientes`} tone="success" />
            <StatChip
              label="Sin contrato"
              value={`${summary.sinContrato} ${summary.sinContrato === 1 ? "cliente" : "clientes"}`}
              tone="neutral"
            />
          </div>
        }
      />

      <TableCard
        title="Listado de Clientes"
        subtitle="Clientes registrados, estado de contrato y datos de contacto"
        actions={
          <FilterBar>
            <FilterSelect
              icon={<Filter size={14} aria-hidden="true" />}
              label="Contrato"
              value={contratoFilter}
              options={CONTRATO_OPTIONS}
              onChange={(v) => {
                setContratoFilter(v);
                setPage(1);
              }}
            />
            <ClearFiltersButton
              onClick={() => {
                setContratoFilter("todos");
                setPage(1);
              }}
              disabled={!hasActiveFilters}
            />
          </FilterBar>
        }
      >
        <DataTable
          columns={columns}
          rows={pageItems}
          getRowKey={(r) => r.id}
          minWidth={760}
          rowFooterColSpan={3}
          renderRowFooter={(cliente) =>
            cliente.contrato ? <ClientPaymentSummary cliente={cliente} /> : null
          }
        />
      </TableCard>

      <Pagination
        page={page}
        totalPages={totalPages}
        shown={pageItems.length}
        total={total}
        onPageChange={setPage}
      />

      <RegistrarClienteModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={(nuevo) => {
          setItems((prev) => [nuevo, ...prev]);
          setPage(1);
        }}
      />
    </>
  );
}
