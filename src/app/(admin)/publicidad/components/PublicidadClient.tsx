"use client";

import { Filter, Plus, TrendingDown, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Button,
  ClearFiltersButton,
  DataTable,
  DateFilter,
  DEFAULT_MONTH_FILTER,
  FilterBar,
  FilterSelect,
  getMonthRange,
  getPreviousRange,
  overlapsRange,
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
  estadosPublicidad,
  publicidades as initialPublicidades,
  type EstadoPublicidad,
  type Publicidad,
} from "@/data/publicidad";
import { daysBetweenInclusive, formatBs, formatDate, parseDate, percentChange } from "@/lib/format";
import { useAdminSearch } from "../../AdminShell";
import styles from "../publicidad.module.css";
import { CrearPublicidadModal } from "./CrearPublicidadModal";

const ESTADO_OPTIONS: SelectOption<"todos" | EstadoPublicidad>[] = [
  { value: "todos", label: "Todos" },
  ...estadosPublicidad.map((e) => ({ value: e, label: e })),
];

const ESTADO_TONE: Record<EstadoPublicidad, Tone> = {
  Activa: "success",
  "En revisión": "warning",
  Pausada: "danger",
  Finalizada: "neutral",
};

function formatBudgetDelta(current: number, previous: number, hasComparison: boolean, positiveIsGood: boolean) {
  if (!hasComparison) return { text: "Total acumulado", tone: "neutral" as Tone };
  const delta = percentChange(current, previous);
  if (delta === null) return { text: "Sin base en el mes anterior", tone: "neutral" as Tone };
  const sign = delta > 0 ? `+${delta}` : `${delta}`;
  const tone: Tone = delta === 0 ? "neutral" : positiveIsGood ? (delta > 0 ? "success" : "danger") : delta > 0 ? "danger" : "success";
  return { text: `${sign}% desde el último mes`, tone };
}

export function PublicidadClient() {
  const { query } = useAdminSearch();
  const referenceDate = useReferenceDate();

  const [items, setItems] = useState<Publicidad[]>(initialPublicidades);
  const [estadoFilter, setEstadoFilter] = useState<"todos" | EstadoPublicidad>("todos");
  const [monthFilter, setMonthFilter] = useState<MonthFilterValue>(DEFAULT_MONTH_FILTER);
  const [modalOpen, setModalOpen] = useState(false);

  const range = useMemo(() => getMonthRange(monthFilter, referenceDate), [monthFilter, referenceDate]);
  const prevRange = useMemo(() => (range ? getPreviousRange(range) : null), [range]);

  const kpis = useMemo(() => {
    const sumInRange = (targetRange: typeof range) => {
      const inPeriod = items.filter((p) =>
        overlapsRange(parseDate(p.fechaInicio), parseDate(p.fechaCierre), targetRange),
      );
      return {
        inversion: inPeriod.reduce((acc, p) => acc + p.inversionTotal, 0),
        costo: inPeriod.reduce((acc, p) => acc + p.costoTotal, 0),
      };
    };
    return { current: sumInRange(range), prev: sumInRange(prevRange) };
  }, [items, range, prevRange]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((p) => {
      if (estadoFilter !== "todos" && p.estado !== estadoFilter) return false;
      if (!overlapsRange(parseDate(p.fechaInicio), parseDate(p.fechaCierre), range)) return false;
      if (q && !`${p.nombre} ${p.cliente} ${p.estado}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, estadoFilter, range, query]);

  const { page, setPage, totalPages, pageItems, total } = usePagination(filtered, 6);
  const hasActiveFilters = estadoFilter !== "todos" || monthFilter !== DEFAULT_MONTH_FILTER;

  const clearFilters = () => {
    setEstadoFilter("todos");
    setMonthFilter(DEFAULT_MONTH_FILTER);
    setPage(1);
  };

  const columns: Column<Publicidad>[] = [
    { key: "nombre", header: "Publicidad", width: "18%", render: (r) => r.nombre },
    { key: "cliente", header: "Cliente", width: "14%", render: (r) => r.cliente },
    { key: "inversionTotal", header: "Inversión total", width: "12%", render: (r) => formatBs(r.inversionTotal) },
    { key: "costoTotal", header: "Coste total", width: "12%", render: (r) => formatBs(r.costoTotal) },
    {
      key: "duracion",
      header: "Duración",
      width: "10%",
      render: (r) => `${daysBetweenInclusive(r.fechaInicio, r.fechaCierre)} días`,
    },
    {
      key: "costoDia",
      header: "Costo / día",
      width: "11%",
      render: (r) => {
        const dias = daysBetweenInclusive(r.fechaInicio, r.fechaCierre);
        return formatBs(r.costoTotal / dias);
      },
    },
    {
      key: "estado",
      header: "Estado",
      width: "10%",
      render: (r) => <StatusText tone={ESTADO_TONE[r.estado]}>{r.estado}</StatusText>,
    },
    {
      key: "fechas",
      header: "Inicio / Cierre",
      width: "13%",
      render: (r) => (
        <div className={styles.datesCell}>
          <span>{formatDate(r.fechaInicio)}</span>
          <span className={styles.dateEnd}>al {formatDate(r.fechaCierre)}</span>
        </div>
      ),
    },
  ];

  const invNote = formatBudgetDelta(kpis.current.inversion, kpis.prev.inversion, !!prevRange, true);
  const costNote = formatBudgetDelta(kpis.current.costo, kpis.prev.costo, !!prevRange, false);
  return (
    <>
      <PageHeader
        title="Publicidad"
        action={
          <Button variant="secondary" icon={<Plus size={16} aria-hidden="true" />} onClick={() => setModalOpen(true)}>
            Crear Publicidad
          </Button>
        }
      />

      <section className={styles.kpis} aria-label="Resumen publicitario">
        <StatCard
          title="Presupuesto Publicitario Ingresado"
          value={formatBs(kpis.current.inversion)}
          icon={<TrendingUp size={16} aria-hidden="true" />}
          tone="success"
          footnote={invNote.text}
          footnoteTone={invNote.tone}
        />
        <StatCard
          title="Gastado por Publicidad"
          value={formatBs(kpis.current.costo)}
          icon={<TrendingDown size={16} aria-hidden="true" />}
          tone="danger"
          footnote={costNote.text}
          footnoteTone={costNote.tone}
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
        title="Publicidades"
        subtitle="Listado de campañas y pautas publicitarias"
        actions={
          <FilterBar>
            <FilterSelect
              icon={<Filter size={14} aria-hidden="true" />}
              label="Estado"
              value={estadoFilter}
              options={ESTADO_OPTIONS}
              onChange={(v) => {
                setEstadoFilter(v);
                setPage(1);
              }}
            />
            <ClearFiltersButton onClick={clearFilters} disabled={!hasActiveFilters} />
          </FilterBar>
        }
      >
        <DataTable columns={columns} rows={pageItems} getRowKey={(r) => r.id} minWidth={920} />
      </TableCard>

      <Pagination
        page={page}
        totalPages={totalPages}
        shown={pageItems.length}
        total={total}
        onPageChange={setPage}
      />

      <CrearPublicidadModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={(nueva) => {
          setItems((prev) => [nueva, ...prev]);
          setPage(1);
        }}
      />
    </>
  );
}
