"use client";

import { AlertTriangle, Bus, Filter, Package, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Badge,
  Button,
  ClearFiltersButton,
  DataTable,
  DateFilter,
  DEFAULT_MONTH_FILTER,
  FilterBar,
  FilterSelect,
  getMonthRange,
  getPreviousRange,
  isInRange,
  PageHeader,
  Pagination,
  StatCard,
  StatusText,
  TableCard,
  usePagination,
  useReferenceDate,
  type Column,
  type MonthFilterValue,
  type SelectOption,
  type Tone,
} from "@/components";
import {
  flujosMovimiento,
  movimientosCajaChica,
  tiposMovimiento,
  type FlujoMovimiento,
  type Movimiento,
  type TipoMovimiento,
} from "@/data/cajaChica";
import { formatBs, formatDateTime, parseDate, percentChange } from "@/lib/format";
import { useAdminSearch } from "../../AdminShell";
import styles from "../cajaChica.module.css";
import { RegistrarMovimientoModal } from "./RegistrarMovimientoModal";

const TIPO_FILTER_OPTIONS: SelectOption<"todos" | TipoMovimiento>[] = [
  { value: "todos", label: "Todos" },
  ...tiposMovimiento.map((t) => ({ value: t, label: t })),
];

const FLUJO_FILTER_OPTIONS: SelectOption<"todos" | FlujoMovimiento>[] = [
  { value: "todos", label: "Todos" },
  ...flujosMovimiento.map((f) => ({ value: f, label: f })),
];

const TIPO_TONE: Record<TipoMovimiento, Tone> = {
  Pasaje: "info",
  Insumos: "warning",
  Emergencia: "danger",
};

const TIPO_LABEL: Record<TipoMovimiento, string> = {
  Pasaje: "Gasto de Pasaje",
  Insumos: "Gasto de Insumos",
  Emergencia: "Gasto de Emergencia",
};

function formatDeltaFootnote(current: number, previous: number, hasComparison: boolean): { text: string; tone: Tone } {
  if (!hasComparison) return { text: "Total acumulado", tone: "neutral" };
  const delta = percentChange(current, previous);
  if (delta === null) return { text: "Nuevo registro en el periodo", tone: "danger" };
  if (delta === 0) return { text: "0% desde el último mes", tone: "neutral" };
  return {
    text: `${delta > 0 ? `+${delta}` : delta}% desde el último mes`,
    tone: delta > 0 ? "danger" : "success",
  };
}

export function CajaChicaClient() {
  const { query } = useAdminSearch();
  const referenceDate = useReferenceDate();

  const [movimientos, setMovimientos] = useState<Movimiento[]>(movimientosCajaChica);
  const [tipoFilter, setTipoFilter] = useState<"todos" | TipoMovimiento>("todos");
  const [flujoFilter, setFlujoFilter] = useState<"todos" | FlujoMovimiento>("todos");
  const [monthFilter, setMonthFilter] = useState<MonthFilterValue>(DEFAULT_MONTH_FILTER);
  const [modalOpen, setModalOpen] = useState(false);

  const range = useMemo(() => getMonthRange(monthFilter, referenceDate), [monthFilter, referenceDate]);
  const prevRange = useMemo(() => (range ? getPreviousRange(range) : null), [range]);

  const kpis = useMemo(() => {
    const sumByTipo = (tipo: TipoMovimiento, targetRange: typeof range) =>
      movimientos
        .filter(
          (m) => m.flujo === "Egreso" && m.tipo === tipo && isInRange(parseDate(m.fecha), targetRange),
        )
        .reduce((acc, m) => acc + m.monto, 0);

    return {
      pasaje: { current: sumByTipo("Pasaje", range), prev: sumByTipo("Pasaje", prevRange) },
      insumos: { current: sumByTipo("Insumos", range), prev: sumByTipo("Insumos", prevRange) },
      emergencia: { current: sumByTipo("Emergencia", range), prev: sumByTipo("Emergencia", prevRange) },
    };
  }, [movimientos, range, prevRange]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return movimientos
      .filter((m) => {
        if (tipoFilter !== "todos" && m.tipo !== tipoFilter) return false;
        if (flujoFilter !== "todos" && m.flujo !== flujoFilter) return false;
        if (!isInRange(parseDate(m.fecha), range)) return false;
        if (q && !`${m.detalle} ${m.tipo} ${m.registradoPor}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => parseDate(b.fecha).getTime() - parseDate(a.fecha).getTime());
  }, [movimientos, tipoFilter, flujoFilter, range, query]);

  const { page, setPage, totalPages, pageItems, total } = usePagination(filtered, 6);

  const hasActiveFilters = tipoFilter !== "todos" || flujoFilter !== "todos" || monthFilter !== DEFAULT_MONTH_FILTER;

  const clearFilters = () => {
    setTipoFilter("todos");
    setFlujoFilter("todos");
    setMonthFilter(DEFAULT_MONTH_FILTER);
    setPage(1);
  };

  const columns: Column<Movimiento>[] = [
    { key: "detalle", header: "Detalle", width: "30%", render: (row) => row.detalle },
    {
      key: "tipo",
      header: "Tipo",
      width: "22%",
      render: (row) => (
        <span className={styles.tipoCell}>
          <StatusText tone={TIPO_TONE[row.tipo]}>
            {row.flujo === "Ingreso" ? `Ingreso · ${row.tipo}` : TIPO_LABEL[row.tipo]}
          </StatusText>
          {row.flujo === "Ingreso" && <Badge tone="success">Ingreso</Badge>}
        </span>
      ),
    },
    { key: "monto", header: "Monto", width: "14%", render: (row) => formatBs(row.monto) },
    { key: "fecha", header: "Fecha y hora", width: "18%", render: (row) => formatDateTime(row.fecha) },
    { key: "registradoPor", header: "Registrado por", width: "16%", render: (row) => row.registradoPor },
  ];

  const pasajeNote = formatDeltaFootnote(kpis.pasaje.current, kpis.pasaje.prev, !!prevRange);
  const insumosNote = formatDeltaFootnote(kpis.insumos.current, kpis.insumos.prev, !!prevRange);
  const emergenciaNote = formatDeltaFootnote(kpis.emergencia.current, kpis.emergencia.prev, !!prevRange);

  return (
    <>
      <PageHeader
        title="Caja Chica"
        action={
          <Button variant="secondary" icon={<Plus size={16} aria-hidden="true" />} onClick={() => setModalOpen(true)}>
            Registrar Movimiento
          </Button>
        }
      />

      <section className={styles.kpis} aria-label="Resumen de gastos">
        <StatCard
          title="Gastos de Pasajes"
          value={formatBs(kpis.pasaje.current)}
          icon={<Bus size={16} aria-hidden="true" />}
          tone="info"
          footnote={pasajeNote.text}
          footnoteTone={pasajeNote.tone}
        />
        <StatCard
          title="Gastos de Insumos"
          value={formatBs(kpis.insumos.current)}
          icon={<Package size={16} aria-hidden="true" />}
          tone="warning"
          footnote={insumosNote.text}
          footnoteTone={insumosNote.tone}
        />
        <StatCard
          title="Gastos de Emergencia"
          value={formatBs(kpis.emergencia.current)}
          icon={<AlertTriangle size={16} aria-hidden="true" />}
          tone="danger"
          footnote={emergenciaNote.text}
          footnoteTone={emergenciaNote.tone}
        />
      </section>

      <DateFilter
        value={monthFilter}
        onChange={(v) => {
          setMonthFilter(v);
          setPage(1);
        }}
        referenceDate={referenceDate}
      />

      <TableCard
        title="Últimos Registros"
        subtitle="Listado de los últimos movimientos en la caja chica"
        actions={
          <FilterBar>
            <FilterSelect
              icon={<Filter size={14} aria-hidden="true" />}
              label="Tipo"
              value={tipoFilter}
              options={TIPO_FILTER_OPTIONS}
              onChange={(v) => {
                setTipoFilter(v);
                setPage(1);
              }}
            />
            <FilterSelect
              label="Flujo"
              value={flujoFilter}
              options={FLUJO_FILTER_OPTIONS}
              onChange={(v) => {
                setFlujoFilter(v);
                setPage(1);
              }}
            />
            <ClearFiltersButton onClick={clearFilters} disabled={!hasActiveFilters} />
          </FilterBar>
        }
      >
        <DataTable columns={columns} rows={pageItems} getRowKey={(r) => r.id} minWidth={760} />
      </TableCard>

      <Pagination
        page={page}
        totalPages={totalPages}
        shown={pageItems.length}
        total={total}
        onPageChange={setPage}
      />

      <RegistrarMovimientoModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={(nuevo) => {
          setMovimientos((prev) => [nuevo, ...prev]);
          setPage(1);
        }}
      />
    </>
  );
}
