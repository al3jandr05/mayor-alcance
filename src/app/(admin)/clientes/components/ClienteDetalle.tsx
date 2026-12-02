"use client";

import clsx from "clsx";
import {
  ArrowLeft,
  Image as ImageIcon,
  Megaphone,
  Pencil,
  Plus,
  Smartphone,
  Trash2,
  Video,
  type LucideIcon,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import {
  Button,
  Dropdown,
  Input,
  Modal,
  SegmentedControl,
  StatusText,
  type SelectOption,
} from "@/components";
import type { Cliente, DetalleCliente, EtapaPagoCliente, ServicioCliente } from "@/data/clientes";
import { formatBs, formatDate, parseDate } from "@/lib/format";
import styles from "./ClienteDetalle.module.css";

interface ClienteDetalleProps {
  cliente: Cliente;
  detalle: DetalleCliente;
  onBack: () => void;
  onUpdateCliente: (cliente: Cliente) => void;
  onUpdateDetalle: (detalle: DetalleCliente) => void;
}

type DetailTab = "contrato" | "paquete" | "pagos";

const TABS: { id: DetailTab; label: string }[] = [
  { id: "contrato", label: "Contrato" },
  { id: "paquete", label: "Paquete" },
  { id: "pagos", label: "Plan de pagos" },
];

const SERVICE_CATALOG: { nombre: string; unidad: string; descripcion: string }[] = [
  {
    nombre: "Edición de video",
    unidad: "videos",
    descripcion: "Reels y TikToks editados con subtítulos y colorización",
  },
  {
    nombre: "Historia de Instagram",
    unidad: "historias",
    descripcion: "Historias diseñadas para promociones, lanzamientos y encuestas",
  },
  {
    nombre: "Diseño de publicaciones",
    unidad: "posts",
    descripcion: "Carruseles y piezas gráficas para Instagram y Facebook",
  },
  {
    nombre: "Gestión de pauta Meta Ads",
    unidad: "campaña",
    descripcion: "Configuración, segmentación y optimización semanal de anuncios",
  },
];

const SERVICE_OPTIONS: SelectOption<string>[] = SERVICE_CATALOG.map((service) => ({
  value: service.nombre,
  label: service.nombre,
}));

const FREQUENCY_OPTIONS: SelectOption<string>[] = [
  { value: "Por mes", label: "Por mes" },
  { value: "Por semana", label: "Por semana" },
  { value: "Por campaña", label: "Por campaña" },
];

function getServiceIcon(name: string): LucideIcon {
  const normalized = name.toLowerCase();
  if (normalized.includes("video")) return Video;
  if (normalized.includes("historia")) return Smartphone;
  if (normalized.includes("diseño")) return ImageIcon;
  return Megaphone;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function getPaymentTotals(stages: EtapaPagoCliente[]) {
  const total = stages.reduce((sum, stage) => sum + stage.monto, 0);
  const paid = stages.reduce((sum, stage) => sum + (stage.estado === "cobrado" ? stage.monto : 0), 0);
  return { total, paid, pending: Math.max(total - paid, 0) };
}

function formatPercent(value: number): string {
  return `${value.toFixed(1).replace(".", ",")}%`;
}

function addMonthsToDate(value: string, months: number): string {
  const date = parseDate(value);
  date.setMonth(date.getMonth() + months);
  date.setDate(date.getDate() - 1);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function SummaryFact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.summaryFact}>
      <span className={styles.factLabel}>{label}</span>
      <span className={styles.factValue}>{children}</span>
    </div>
  );
}

function InfoField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.infoField}>
      <span className={styles.infoLabel}>{label}</span>
      <span className={styles.infoValue}>{children}</span>
    </div>
  );
}

function DetailEmptyState({ children }: { children: ReactNode }) {
  return <p className={styles.emptyState}>{children}</p>;
}

export function ClienteDetalle({
  cliente,
  detalle,
  onBack,
  onUpdateCliente,
  onUpdateDetalle,
}: ClienteDetalleProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>("contrato");
  const [contractEditorOpen, setContractEditorOpen] = useState(false);
  const [serviceEditor, setServiceEditor] = useState<{ service?: ServicioCliente } | null>(null);
  const [paymentEditorOpen, setPaymentEditorOpen] = useState(false);
  const contract = cliente.contrato;
  const paymentTotals = getPaymentTotals(detalle.etapasPago);

  const updatePaymentStages = (stages: EtapaPagoCliente[]) => {
    onUpdateDetalle({ ...detalle, etapasPago: stages });
    if (contract) {
      const { total, paid } = getPaymentTotals(stages);
      const nextPayment = stages.find((stage) => stage.estado === "pendiente");
      onUpdateCliente({
        ...cliente,
        contrato: {
          ...contract,
          montoContrato: total,
          montoPagado: paid,
          proximoPago: nextPayment?.fechaEstimada,
        },
      });
    }
    setPaymentEditorOpen(false);
  };

  const saveService = (service: ServicioCliente) => {
    const services = serviceEditor?.service
      ? detalle.servicios.map((item) => (item.id === service.id ? service : item))
      : [...detalle.servicios, service];
    onUpdateDetalle({ ...detalle, servicios: services });
    setServiceEditor(null);
  };

  const removeService = (service: ServicioCliente) => {
    if (!window.confirm(`¿Eliminar "${service.nombre}" del paquete?`)) return;
    onUpdateDetalle({
      ...detalle,
      servicios: detalle.servicios.filter((item) => item.id !== service.id),
    });
  };

  const saveContract = (nombreContrato: string, descripcionContrato: string, duracionMeses: number) => {
    onUpdateDetalle({
      ...detalle,
      nombreContrato,
      descripcionContrato,
      duracionMeses,
      fechaFin: addMonthsToDate(detalle.fechaInicio, duracionMeses),
    });
    setContractEditorOpen(false);
  };

  return (
    <div className={styles.detailPage}>
      <Button
        variant="ghost"
        className={styles.backButton}
        icon={<ArrowLeft size={14} aria-hidden="true" />}
        onClick={onBack}
      >
        Volver a Clientes
      </Button>
      <h1 className={styles.pageTitle}>{cliente.nombre}</h1>

      <section className={styles.summaryCard} aria-label={`Resumen de ${cliente.nombre}`}>
        <div className={styles.clientIdentity}>
          <span className={styles.avatar} aria-hidden="true">{getInitials(cliente.nombre)}</span>
          <div className={styles.clientIdentityText}>
            <div className={styles.identityTitle}>
              <strong>{cliente.nombre}</strong>
              <StatusText tone={contract ? "success" : "neutral"}>
                {contract ? "Contrato activo" : "Sin contrato"}
              </StatusText>
            </div>
            <span className={styles.clientSince}>
              Cliente desde {detalle.clienteDesde} · Rubro {detalle.rubro}
            </span>
          </div>
        </div>
        <div className={styles.summaryFacts}>
          <SummaryFact label="Número">{cliente.telefono}</SummaryFact>
          <SummaryFact label="Correo">{cliente.correo}</SummaryFact>
          <SummaryFact label="Contrato">{detalle.numeroContrato || "—"}</SummaryFact>
          <SummaryFact label="Ingresos totales">{formatBs(contract?.montoContrato ?? 0)}</SummaryFact>
        </div>
      </section>

      <section className={styles.detailCard} aria-label="Detalles del cliente">
        <div className={styles.tabs} role="tablist" aria-label="Información del cliente">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              id={`client-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls="client-tab-panel"
              className={clsx(styles.tab, activeTab === tab.id && styles.activeTab)}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div
          id="client-tab-panel"
          className={styles.tabPanel}
          role="tabpanel"
          aria-labelledby={`client-tab-${activeTab}`}
        >
          {activeTab === "contrato" && (
            <ContractTab
              cliente={cliente}
              detalle={detalle}
              onEdit={() => setContractEditorOpen(true)}
            />
          )}
          {activeTab === "paquete" && (
            <PackageTab
              cliente={cliente}
              detalle={detalle}
              onAdd={() => setServiceEditor({})}
              onEdit={(service) => setServiceEditor({ service })}
              onDelete={removeService}
            />
          )}
          {activeTab === "pagos" && (
            <PaymentPlanTab
              cliente={cliente}
              stages={detalle.etapasPago}
              totals={paymentTotals}
              onEdit={() => setPaymentEditorOpen(true)}
            />
          )}
        </div>
      </section>

      {contractEditorOpen && (
        <EditContractModal
          detalle={detalle}
          onClose={() => setContractEditorOpen(false)}
          onSave={saveContract}
        />
      )}
      {serviceEditor && (
        <ServiceEditorModal
          service={serviceEditor.service}
          onClose={() => setServiceEditor(null)}
          onSave={saveService}
        />
      )}
      {paymentEditorOpen && (
        <PaymentPlanModal
          initialStages={detalle.etapasPago}
          services={detalle.servicios}
          onClose={() => setPaymentEditorOpen(false)}
          onSave={updatePaymentStages}
        />
      )}
    </div>
  );
}

function ContractTab({
  cliente,
  detalle,
  onEdit,
}: {
  cliente: Cliente;
  detalle: DetalleCliente;
  onEdit: () => void;
}) {
  return (
    <>
      <div className={styles.sectionHeader}>
        <div>
          <h2>Detalle del contrato</h2>
          <p>Información y vigencia del acuerdo comercial actual</p>
        </div>
        {cliente.contrato && (
          <Button variant="primary" icon={<Pencil size={14} />} onClick={onEdit}>
            Editar contrato
          </Button>
        )}
      </div>
      {cliente.contrato ? (
        <div className={styles.contractInfo}>
          <div className={styles.contractFields}>
            <InfoField label="Nombre del contrato">{detalle.nombreContrato}</InfoField>
            <InfoField label="Duración">
              {detalle.duracionMeses} meses ({formatDate(detalle.fechaInicio)} – {formatDate(detalle.fechaFin)})
            </InfoField>
            <InfoField label="Estado">
              <span className={styles.activeState}>
                Vigente{detalle.renovacionAutomatica ? " · Renovación automática" : ""}
              </span>
            </InfoField>
          </div>
          <div className={styles.contractDescription}>
            <span className={styles.infoLabel}>Descripción del contrato</span>
            <p>{detalle.descripcionContrato}</p>
          </div>
        </div>
      ) : (
        <DetailEmptyState>Este cliente todavía no tiene un contrato activo.</DetailEmptyState>
      )}
    </>
  );
}

function PackageTab({
  cliente,
  detalle,
  onAdd,
  onEdit,
  onDelete,
}: {
  cliente: Cliente;
  detalle: DetalleCliente;
  onAdd: () => void;
  onEdit: (service: ServicioCliente) => void;
  onDelete: (service: ServicioCliente) => void;
}) {
  const includedCount = detalle.servicios.filter((service) => service.tipo === "incluido").length;

  return (
    <>
      <div className={styles.sectionHeader}>
        <div>
          <h2>Paquete: {cliente.contrato?.plan ?? "Sin paquete activo"}</h2>
          <p>
            {cliente.contrato
              ? `Servicios asignados según el contrato ${detalle.numeroContrato} · ${includedCount} incluidos`
              : "Asigna un contrato para configurar los servicios"}
          </p>
        </div>
        {cliente.contrato && (
          <Button variant="primary" icon={<Plus size={15} />} onClick={onAdd}>
            Agregar servicio
          </Button>
        )}
      </div>
      {detalle.servicios.length > 0 ? (
        <div className={styles.serviceList}>
          {detalle.servicios.map((service, index) => {
            const Icon = getServiceIcon(service.nombre);
            return (
              <article className={styles.serviceRow} key={service.id}>
                <div className={styles.serviceIdentity}>
                  <span className={clsx(styles.serviceIcon, styles[`serviceIcon${index % 4}`])}>
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <div className={styles.serviceText}>
                    <h3>{service.nombre}</h3>
                    <p>{service.descripcion}</p>
                  </div>
                </div>
                <span className={styles.serviceFrequency}>
                  {service.cantidad} {service.unidad} / {service.frecuencia.replace(/^Por /i, "").toLowerCase()}
                </span>
                <span
                  className={clsx(
                    styles.serviceType,
                    service.tipo === "incluido" ? styles.included : styles.additional,
                  )}
                >
                  {service.tipo === "incluido" ? "Incluido" : "Adicional"}
                </span>
                <div className={styles.serviceActions}>
                  <button
                    type="button"
                    className={styles.iconButton}
                    aria-label={`Editar ${service.nombre}`}
                    onClick={() => onEdit(service)}
                  >
                    <Pencil size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className={`${styles.iconButton} ${styles.deleteButton}`}
                    aria-label={`Eliminar ${service.nombre}`}
                    onClick={() => onDelete(service)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <DetailEmptyState>
          {cliente.contrato ? "Todavía no hay servicios en este paquete." : "No hay servicios para mostrar."}
        </DetailEmptyState>
      )}
    </>
  );
}

function PaymentPlanTab({
  cliente,
  stages,
  totals,
  onEdit,
}: {
  cliente: Cliente;
  stages: EtapaPagoCliente[];
  totals: ReturnType<typeof getPaymentTotals>;
  onEdit: () => void;
}) {
  const percent = totals.total > 0 ? (totals.paid / totals.total) * 100 : 0;

  return (
    <>
      <div className={styles.sectionHeader}>
        <div>
          <h2>Plan de pagos flexible</h2>
          <p>Cobros configurados por etapa y servicio asociado</p>
        </div>
        {cliente.contrato && (
          <Button variant="primary" icon={<Pencil size={14} />} onClick={onEdit}>
            Modificar plan
          </Button>
        )}
      </div>
      {cliente.contrato ? (
        <>
          <div className={styles.paymentStats}>
            <PaymentStat label="Total del plan" value={formatBs(totals.total)} tone="total">
              {stages.length} etapas configuradas
            </PaymentStat>
            <PaymentStat label="Cobrado" value={formatBs(totals.paid)} tone="paid">
              {formatPercent(percent)} del total cobrado
            </PaymentStat>
            <PaymentStat label="Falta por pagar" value={formatBs(totals.pending)} tone="pending">
              {stages.filter((stage) => stage.estado === "pendiente").length} etapas pendientes
            </PaymentStat>
          </div>
          {stages.length > 0 ? (
            <div className={styles.tableScroll}>
              <table className={styles.paymentTable}>
                <thead>
                  <tr>
                    <th>Etapa</th>
                    <th>Servicio asociado</th>
                    <th>Monto</th>
                    <th>Fecha</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {stages.map((stage) => (
                    <tr key={stage.id}>
                      <td>{stage.nombre}</td>
                      <td>{stage.servicio}</td>
                      <td>{formatBs(stage.monto)}</td>
                      <td>{formatDate(stage.fechaEstimada)}</td>
                      <td>
                        <StatusText tone={stage.estado === "cobrado" ? "success" : "warning"}>
                          {stage.estado === "cobrado" ? "Cobrado" : "Pendiente"}
                        </StatusText>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <DetailEmptyState>Este plan todavía no tiene etapas de pago.</DetailEmptyState>
          )}
        </>
      ) : (
        <DetailEmptyState>Este cliente no tiene un contrato con plan de pagos.</DetailEmptyState>
      )}
    </>
  );
}

function PaymentStat({
  label,
  value,
  tone,
  children,
}: {
  label: string;
  value: string;
  tone: "total" | "paid" | "pending";
  children: ReactNode;
}) {
  return (
    <article className={clsx(styles.paymentStat, styles[`stat${tone}`])}>
      <span className={styles.infoLabel}>{label}</span>
      <strong>{value}</strong>
      <span className={styles.statFootnote}>{children}</span>
    </article>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  error,
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption<string>[];
  error?: string;
  required?: boolean;
}) {
  return (
    <Dropdown
      label={label}
      value={value}
      onChange={onChange}
      options={options}
      error={error}
      required={required}
    />
  );
}

function EditContractModal({
  detalle,
  onClose,
  onSave,
}: {
  detalle: DetalleCliente;
  onClose: () => void;
  onSave: (name: string, description: string, duration: number) => void;
}) {
  const formId = "editar-contrato-cliente";
  const [name, setName] = useState(detalle.nombreContrato);
  const [description, setDescription] = useState(detalle.descripcionContrato);
  const [duration, setDuration] = useState(`${detalle.duracionMeses}`);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const months = Number(duration);
    if (!name.trim()) nextErrors.name = "Ingresa el nombre del contrato.";
    if (!description.trim()) nextErrors.description = "Ingresa una descripción.";
    if (!Number.isInteger(months) || months < 1) nextErrors.duration = "La duración debe ser de al menos un mes.";
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    onSave(name.trim(), description.trim(), months);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Editar contrato"
      subtitle="Modifica el nombre, descripción y duración del contrato"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" form={formId} variant="primary">Guardar cambios</Button>
        </>
      }
    >
      <form id={formId} className={styles.modalForm} onSubmit={submit} noValidate>
        <Input
          label="Nombre del contrato"
          variant="filled"
          required
          maxLength={100}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setErrors((previous) => ({ ...previous, name: "" }));
          }}
          error={errors.name}
        />
        <label className={styles.formField}>
          <span>Descripción</span>
          <textarea
            className={styles.textarea}
            rows={4}
            maxLength={500}
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              setErrors((previous) => ({ ...previous, description: "" }));
            }}
          />
          {errors.description && <span className={styles.fieldError}>{errors.description}</span>}
        </label>
        <Input
          label="Duración (meses)"
          variant="filled"
          required
          type="number"
          min="1"
          step="1"
          value={duration}
          onChange={(event) => {
            setDuration(event.target.value);
            setErrors((previous) => ({ ...previous, duration: "" }));
          }}
          error={errors.duration}
        />
      </form>
    </Modal>
  );
}

function ServiceEditorModal({
  service,
  onClose,
  onSave,
}: {
  service?: ServicioCliente;
  onClose: () => void;
  onSave: (service: ServicioCliente) => void;
}) {
  const formId = "editar-servicio-paquete";
  const initialTemplate = SERVICE_CATALOG.find((item) => item.nombre === service?.nombre) ?? SERVICE_CATALOG[0];
  const [name, setName] = useState(service?.nombre ?? initialTemplate.nombre);
  const [quantity, setQuantity] = useState(`${service?.cantidad ?? 1}`);
  const [frequency, setFrequency] = useState(service?.frecuencia ?? "Por mes");
  const [type, setType] = useState<ServicioCliente["tipo"]>(service?.tipo ?? "incluido");
  const [description, setDescription] = useState(service?.descripcion ?? initialTemplate.descripcion);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const changeService = (newName: string) => {
    const template = SERVICE_CATALOG.find((item) => item.nombre === newName);
    setName(newName);
    if (template) setDescription(template.descripcion);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const count = Number(quantity);
    const nextErrors: Record<string, string> = {};
    if (!name) nextErrors.name = "Selecciona un servicio.";
    if (!Number.isInteger(count) || count < 1) nextErrors.quantity = "Ingresa una cantidad válida.";
    if (!description.trim()) nextErrors.description = "Describe el entregable.";
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    const template = SERVICE_CATALOG.find((item) => item.nombre === name);
    onSave({
      id: service?.id ?? `srv-${Date.now()}`,
      nombre: name,
      descripcion: description.trim(),
      cantidad: count,
      unidad: template?.unidad ?? service?.unidad ?? "servicios",
      frecuencia: frequency,
      tipo: type,
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={service ? "Editar servicio" : "Agregar servicio al paquete"}
      subtitle={service ? "Actualiza el entregable del paquete" : "Añade un entregable al paquete del cliente"}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" form={formId} variant="primary">
            {service ? "Guardar cambios" : "Agregar servicio"}
          </Button>
        </>
      }
    >
      <form id={formId} className={styles.modalForm} onSubmit={submit} noValidate>
        <SelectField
          label="Servicio"
          value={name}
          onChange={changeService}
          options={SERVICE_OPTIONS}
          required
          error={errors.name}
        />
        <div className={styles.formGrid}>
          <Input
            label="Cantidad"
            variant="filled"
            required
            type="number"
            min="1"
            step="1"
            value={quantity}
            onChange={(event) => {
              setQuantity(event.target.value);
              setErrors((previous) => ({ ...previous, quantity: "" }));
            }}
            error={errors.quantity}
          />
          <SelectField
            label="Frecuencia"
            value={frequency}
            onChange={setFrequency}
            options={FREQUENCY_OPTIONS}
          />
        </div>
        <SegmentedControl
          label="Tipo en paquete"
          value={type}
          onChange={setType}
          options={[
            { value: "incluido", label: "Incluido" },
            { value: "adicional", label: "Adicional" },
          ]}
        />
        <label className={styles.formField}>
          <span>Descripción del entregable</span>
          <textarea
            className={styles.textarea}
            rows={3}
            maxLength={300}
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              setErrors((previous) => ({ ...previous, description: "" }));
            }}
          />
          {errors.description && <span className={styles.fieldError}>{errors.description}</span>}
        </label>
      </form>
    </Modal>
  );
}

function PaymentPlanModal({
  initialStages,
  services,
  onClose,
  onSave,
}: {
  initialStages: EtapaPagoCliente[];
  services: ServicioCliente[];
  onClose: () => void;
  onSave: (stages: EtapaPagoCliente[]) => void;
}) {
  const formId = "editar-plan-pagos-cliente";
  const [stages, setStages] = useState(() => initialStages.map((stage) => ({ ...stage })));
  const [selectedId, setSelectedId] = useState(initialStages[0]?.id ?? "");
  const [error, setError] = useState("");
  const selectedStage = stages.find((stage) => stage.id === selectedId) ?? null;
  const totals = getPaymentTotals(stages);
  const serviceOptions = Array.from(new Set([
    ...services.map((service) => service.nombre),
    ...stages.map((stage) => stage.servicio),
    "Paquete completo mensual",
  ]));

  const updateSelectedStage = (patch: Partial<EtapaPagoCliente>) => {
    setStages((previous) =>
      previous.map((stage) => (stage.id === selectedId ? { ...stage, ...patch } : stage)),
    );
    setError("");
  };

  const addStage = () => {
    const id = `pay-${Date.now()}-${stages.length}`;
    const nextStage: EtapaPagoCliente = {
      id,
      nombre: `Etapa ${stages.length + 1} · Nueva etapa`,
      servicio: services[0]?.nombre ?? "Paquete completo mensual",
      monto: 0,
      fechaEstimada: "",
      estado: "pendiente",
    };
    setStages((previous) => [...previous, nextStage]);
    setSelectedId(id);
    setError("");
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      stages.length === 0 ||
      stages.some((stage) =>
        !stage.nombre.trim() ||
        !stage.servicio.trim() ||
        !Number.isFinite(stage.monto) ||
        stage.monto <= 0 ||
        !stage.fechaEstimada,
      )
    ) {
      setError("Completa el servicio, monto y fecha estimada de cada etapa.");
      return;
    }
    onSave(stages);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Modificar plan de pagos"
      subtitle="Ajusta las etapas, servicios y montos de forma flexible"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" form={formId} variant="primary">Guardar plan</Button>
        </>
      }
    >
      <div className={styles.modalPaymentStats}>
        <PaymentStat label="Total del plan" value={formatBs(totals.total)} tone="total">
          {stages.length} etapas configuradas
        </PaymentStat>
        <PaymentStat label="Cobrado" value={formatBs(totals.paid)} tone="paid">
          {formatPercent(totals.total > 0 ? (totals.paid / totals.total) * 100 : 0)} del total cobrado
        </PaymentStat>
        <PaymentStat label="Falta por pagar" value={formatBs(totals.pending)} tone="pending">
          {stages.filter((stage) => stage.estado === "pendiente").length} etapas pendientes
        </PaymentStat>
      </div>
      <form id={formId} className={styles.modalForm} onSubmit={submit} noValidate>
        {selectedStage ? (
          <>
            <SelectField
              label="Etapa del plan"
              value={selectedId}
              onChange={setSelectedId}
              options={stages.map((stage) => ({ value: stage.id, label: stage.nombre }))}
            />
            <SelectField
              label="Servicio asociado"
              value={selectedStage.servicio}
              onChange={(servicio) => updateSelectedStage({ servicio })}
              options={serviceOptions.map((service) => ({ value: service, label: service }))}
            />
            <div className={styles.formGrid}>
              <Input
                label="Monto de etapa"
                variant="filled"
                required
                type="number"
                min="0.01"
                step="0.01"
                suffix="Bs."
                value={`${selectedStage.monto}`}
                onChange={(event) => updateSelectedStage({ monto: Number(event.target.value) })}
              />
              <Input
                label="Fecha estimada"
                variant="filled"
                required
                type="date"
                value={selectedStage.fechaEstimada}
                onChange={(event) => updateSelectedStage({ fechaEstimada: event.target.value })}
              />
            </div>
            <SegmentedControl
              label="Estado de la etapa"
              value={selectedStage.estado}
              onChange={(estado) => updateSelectedStage({ estado })}
              options={[
                { value: "pendiente", label: "Pendiente" },
                { value: "cobrado", label: "Cobrado" },
              ]}
            />
          </>
        ) : (
          <DetailEmptyState>Agrega una etapa para configurar el plan.</DetailEmptyState>
        )}
        <Button
          type="button"
          variant="outline"
          icon={<Plus size={14} aria-hidden="true" />}
          onClick={addStage}
        >
          Añadir una nueva etapa al plan
        </Button>
        {error && <p className={styles.fieldError}>{error}</p>}
      </form>
    </Modal>
  );
}
