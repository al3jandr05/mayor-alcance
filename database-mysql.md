# Esquema MySQL — Mayor Alcance

Esquema inicial para MySQL 8.0.16 o superior. Modela los módulos, formularios y relaciones que actualmente aparecen en el front. No contiene contraseñas ni credenciales de conexión.

El bloque crea la base, las tablas y datos de ejemplo. Las tablas se pueden crear de forma repetible; ejecutar los `INSERT` de muestra una sola vez en una base vacía.

## Relaciones principales

- Un cliente puede tener varios contratos y campañas publicitarias.
- Un contrato contiene servicios y etapas de pago.
- Cada miembro tiene horarios semanales, asistencias y nóminas; adelantos, descuentos y horas extra pueden asociarse a una nómina.
- Los movimientos de caja registran opcionalmente al usuario que los ingresó.

## Script

```sql
CREATE DATABASE IF NOT EXISTS mayor_alcance
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE mayor_alcance;

CREATE TABLE IF NOT EXISTS clientes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(120) NOT NULL,
  telefono VARCHAR(24) NOT NULL,
  correo VARCHAR(254) NOT NULL,
  rubro VARCHAR(100) NULL,
  cliente_desde DATE NULL,
  estado ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_clientes_correo (correo),
  KEY ix_clientes_estado (estado)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS personal (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(120) NOT NULL,
  rol VARCHAR(100) NOT NULL,
  telefono VARCHAR(24) NOT NULL,
  correo VARCHAR(254) NOT NULL,
  salario_mensual DECIMAL(12,2) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_personal_correo (correo),
  CONSTRAINT chk_personal_salario CHECK (salario_mensual > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS usuarios (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  personal_id BIGINT UNSIGNED NULL,
  nombre_usuario VARCHAR(80) NOT NULL,
  correo VARCHAR(254) NOT NULL,
  hash_contrasena VARCHAR(255) NULL,
  rol ENUM('administrador', 'operador') NOT NULL DEFAULT 'operador',
  activo BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuarios_nombre (nombre_usuario),
  UNIQUE KEY uq_usuarios_correo (correo),
  UNIQUE KEY uq_usuarios_personal (personal_id),
  CONSTRAINT fk_usuarios_personal FOREIGN KEY (personal_id)
    REFERENCES personal (id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS contratos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  cliente_id BIGINT UNSIGNED NOT NULL,
  numero VARCHAR(40) NOT NULL,
  nombre VARCHAR(160) NOT NULL,
  plan VARCHAR(120) NOT NULL,
  descripcion TEXT NOT NULL,
  monto_total DECIMAL(12,2) NOT NULL,
  duracion_meses SMALLINT UNSIGNED NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  renovacion_automatica BOOLEAN NOT NULL DEFAULT FALSE,
  estado ENUM('vigente', 'borrador', 'vencido', 'cancelado') NOT NULL DEFAULT 'vigente',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_contratos_numero (numero),
  KEY ix_contratos_cliente_estado (cliente_id, estado),
  CONSTRAINT fk_contratos_cliente FOREIGN KEY (cliente_id)
    REFERENCES clientes (id) ON DELETE RESTRICT,
  CONSTRAINT chk_contratos_monto CHECK (monto_total >= 0),
  CONSTRAINT chk_contratos_duracion CHECK (duracion_meses > 0),
  CONSTRAINT chk_contratos_fechas CHECK (fecha_fin >= fecha_inicio)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS servicios_contrato (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  contrato_id BIGINT UNSIGNED NOT NULL,
  nombre VARCHAR(140) NOT NULL,
  descripcion TEXT NOT NULL,
  cantidad DECIMAL(10,2) NOT NULL,
  unidad VARCHAR(40) NOT NULL,
  frecuencia VARCHAR(60) NOT NULL,
  tipo ENUM('incluido', 'adicional') NOT NULL DEFAULT 'incluido',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_servicios_contrato (contrato_id),
  CONSTRAINT fk_servicios_contrato FOREIGN KEY (contrato_id)
    REFERENCES contratos (id) ON DELETE CASCADE,
  CONSTRAINT chk_servicios_cantidad CHECK (cantidad > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pagos_contrato (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  contrato_id BIGINT UNSIGNED NOT NULL,
  nombre_etapa VARCHAR(160) NOT NULL,
  servicio_asociado VARCHAR(240) NOT NULL,
  monto DECIMAL(12,2) NOT NULL,
  fecha_estimada DATE NOT NULL,
  fecha_cobro DATE NULL,
  estado ENUM('pendiente', 'cobrado') NOT NULL DEFAULT 'pendiente',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_pagos_contrato_fecha (contrato_id, fecha_estimada),
  KEY ix_pagos_estado (estado),
  CONSTRAINT fk_pagos_contrato FOREIGN KEY (contrato_id)
    REFERENCES contratos (id) ON DELETE CASCADE,
  CONSTRAINT chk_pagos_monto CHECK (monto > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS publicidades (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  cliente_id BIGINT UNSIGNED NOT NULL,
  nombre VARCHAR(160) NOT NULL,
  inversion_total DECIMAL(12,2) NOT NULL,
  costo_total DECIMAL(12,2) NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_cierre DATE NOT NULL,
  estado ENUM('Activa', 'En revisión', 'Pausada', 'Finalizada') NOT NULL DEFAULT 'Activa',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_publicidades_cliente (cliente_id),
  KEY ix_publicidades_fechas (fecha_inicio, fecha_cierre),
  KEY ix_publicidades_estado (estado),
  CONSTRAINT fk_publicidades_cliente FOREIGN KEY (cliente_id)
    REFERENCES clientes (id) ON DELETE RESTRICT,
  CONSTRAINT chk_publicidades_montos CHECK (inversion_total > 0 AND costo_total > 0),
  CONSTRAINT chk_publicidades_fechas CHECK (fecha_cierre >= fecha_inicio)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS movimientos_caja (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  detalle VARCHAR(180) NOT NULL,
  tipo ENUM('Pasaje', 'Insumos', 'Emergencia') NOT NULL,
  flujo ENUM('Ingreso', 'Egreso') NOT NULL,
  monto DECIMAL(12,2) NOT NULL,
  fecha_hora DATETIME NOT NULL,
  registrado_por_usuario_id BIGINT UNSIGNED NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_movimientos_fecha (fecha_hora),
  KEY ix_movimientos_tipo_flujo (tipo, flujo),
  KEY ix_movimientos_usuario (registrado_por_usuario_id),
  CONSTRAINT fk_movimientos_usuario FOREIGN KEY (registrado_por_usuario_id)
    REFERENCES usuarios (id) ON DELETE SET NULL,
  CONSTRAINT chk_movimientos_monto CHECK (monto > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS nominas (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  personal_id BIGINT UNSIGNED NOT NULL,
  periodo DATE NOT NULL COMMENT 'Primer día del mes de nómina',
  salario_base DECIMAL(12,2) NOT NULL,
  salario_pagado DECIMAL(12,2) NOT NULL DEFAULT 0,
  pagado_en DATE NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_nominas_personal_periodo (personal_id, periodo),
  CONSTRAINT fk_nominas_personal FOREIGN KEY (personal_id)
    REFERENCES personal (id) ON DELETE RESTRICT,
  CONSTRAINT chk_nominas_periodo CHECK (DAYOFMONTH(periodo) = 1),
  CONSTRAINT chk_nominas_montos CHECK (salario_base >= 0 AND salario_pagado >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS horarios_semanales (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  personal_id BIGINT UNSIGNED NOT NULL,
  dia_semana TINYINT UNSIGNED NOT NULL COMMENT '1=Lunes ... 7=Domingo',
  trabaja BOOLEAN NOT NULL DEFAULT TRUE,
  hora_entrada TIME NULL,
  hora_salida TIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_horario_personal_dia (personal_id, dia_semana),
  CONSTRAINT fk_horarios_personal FOREIGN KEY (personal_id)
    REFERENCES personal (id) ON DELETE CASCADE,
  CONSTRAINT chk_horarios_dia CHECK (dia_semana BETWEEN 1 AND 7),
  CONSTRAINT chk_horarios_horas CHECK (
    (trabaja = FALSE AND hora_entrada IS NULL AND hora_salida IS NULL)
    OR
    (trabaja = TRUE AND hora_entrada IS NOT NULL AND hora_salida IS NOT NULL AND hora_salida > hora_entrada)
  )
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS asistencias (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  personal_id BIGINT UNSIGNED NOT NULL,
  fecha DATE NOT NULL,
  estado ENUM('pendiente', 'llego', 'no-llego') NOT NULL DEFAULT 'pendiente',
  hora_llegada TIME NULL,
  detalle VARCHAR(180) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_asistencia_personal_fecha (personal_id, fecha),
  KEY ix_asistencias_fecha_estado (fecha, estado),
  CONSTRAINT fk_asistencias_personal FOREIGN KEY (personal_id)
    REFERENCES personal (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS adelantos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  personal_id BIGINT UNSIGNED NOT NULL,
  nomina_id BIGINT UNSIGNED NULL,
  motivo VARCHAR(160) NOT NULL,
  monto DECIMAL(12,2) NOT NULL,
  fecha DATE NOT NULL,
  estado ENUM('pendiente', 'descontado') NOT NULL DEFAULT 'pendiente',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_adelantos_personal_fecha (personal_id, fecha),
  CONSTRAINT fk_adelantos_personal FOREIGN KEY (personal_id)
    REFERENCES personal (id) ON DELETE RESTRICT,
  CONSTRAINT fk_adelantos_nomina FOREIGN KEY (nomina_id)
    REFERENCES nominas (id) ON DELETE SET NULL,
  CONSTRAINT chk_adelantos_monto CHECK (monto > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS descuentos_personal (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  personal_id BIGINT UNSIGNED NOT NULL,
  nomina_id BIGINT UNSIGNED NULL,
  motivo VARCHAR(160) NOT NULL,
  observacion VARCHAR(300) NULL,
  monto DECIMAL(12,2) NOT NULL,
  fecha DATE NOT NULL,
  estado ENUM('pendiente', 'aplicado') NOT NULL DEFAULT 'aplicado',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_descuentos_personal_fecha (personal_id, fecha),
  CONSTRAINT fk_descuentos_personal FOREIGN KEY (personal_id)
    REFERENCES personal (id) ON DELETE RESTRICT,
  CONSTRAINT fk_descuentos_nomina FOREIGN KEY (nomina_id)
    REFERENCES nominas (id) ON DELETE SET NULL,
  CONSTRAINT chk_descuentos_monto CHECK (monto > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS horas_extra (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  personal_id BIGINT UNSIGNED NOT NULL,
  nomina_id BIGINT UNSIGNED NULL,
  actividad VARCHAR(180) NOT NULL,
  horas DECIMAL(7,2) NOT NULL,
  monto DECIMAL(12,2) NOT NULL,
  fecha DATE NOT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_horas_extra_personal_fecha (personal_id, fecha),
  CONSTRAINT fk_horas_extra_personal FOREIGN KEY (personal_id)
    REFERENCES personal (id) ON DELETE RESTRICT,
  CONSTRAINT fk_horas_extra_nomina FOREIGN KEY (nomina_id)
    REFERENCES nominas (id) ON DELETE SET NULL,
  CONSTRAINT chk_horas_extra_valores CHECK (horas > 0 AND monto > 0)
) ENGINE=InnoDB;

-- Clientes
INSERT INTO clientes (id, nombre, telefono, correo, rubro, cliente_desde) VALUES
  (1, 'Boutique Laura', '+591 7123-4567', 'contacto@boutiquelaura.com', 'Moda', '2026-08-01'),
  (2, 'Restaurante El Sol', '+591 7654-3210', 'admin@elsol.bo', 'Restaurantes', '2026-05-01'),
  (3, 'Clínica Dental Vida', '+591 7201-8899', 'info@clinicavida.com', 'Salud', '2026-01-01'),
  (4, 'Ferretería Norte', '+591 7890-1122', 'ventas@ferreterianorte.bo', 'Comercio', '2026-01-01'),
  (5, 'Gimnasio Fuerza Total', '+591 7345-6789', 'hola@fuerzatotal.bo', 'Fitness', '2026-03-01'),
  (6, 'Librería El Saber', '+591 7012-3344', 'contacto@elsaber.bo', 'Educación', '2026-02-01');

-- Personal y usuarios de demostración sin credenciales activas
INSERT INTO personal (id, nombre, rol, telefono, correo, salario_mensual) VALUES
  (1, 'Dagner Molina', 'Editor de Video', '+591 7100-2233', 'dagner@mayoralcance.com', 3200.00),
  (2, 'María López', 'Community Manager', '+591 7211-4455', 'maria@mayoralcance.com', 4000.00),
  (3, 'Juan Pérez', 'Diseñador Gráfico', '+591 7322-6677', 'juan@mayoralcance.com', 3800.00),
  (4, 'Carlos Rojas', 'Media Buyer', '+591 7433-8899', 'carlos@mayoralcance.com', 4200.00);

INSERT INTO usuarios (id, personal_id, nombre_usuario, correo, rol, activo) VALUES
  (1, 1, 'dagner.molina', 'dagner@mayoralcance.com', 'administrador', FALSE),
  (2, 2, 'maria.lopez', 'maria@mayoralcance.com', 'operador', FALSE),
  (3, 3, 'juan.perez', 'juan@mayoralcance.com', 'operador', FALSE),
  (4, 4, 'carlos.rojas', 'carlos@mayoralcance.com', 'operador', FALSE);

-- Contratos vigentes. Los contratos sin cliente asociado no se crean.
INSERT INTO contratos
  (id, cliente_id, numero, nombre, plan, descripcion, monto_total, duracion_meses, fecha_inicio, fecha_fin, renovacion_automatica)
VALUES
  (1, 1, 'CTR-2026-014', 'Contrato Mensual Redes + Pauta Pro', 'Mensual Pro',
   'Gestión integral de contenido para Instagram y Facebook, producción de videos, diseño de publicaciones, pauta en Meta Ads y reporte mensual.',
   6500.00, 6, '2026-08-01', '2027-01-31', TRUE),
  (2, 2, 'CTR-2026-002', 'Contrato Pauta + Redes', 'Pauta + Redes',
   'Gestión mensual de redes sociales y campañas publicitarias.',
   6000.00, 6, '2026-07-01', '2026-12-31', TRUE),
  (3, 3, 'CTR-2026-003', 'Contrato Básico', 'Básico',
   'Servicios básicos de contenido y presencia digital.',
   3000.00, 6, '2026-07-01', '2026-12-31', FALSE),
  (4, 5, 'CTR-2026-005', 'Contrato Mensual Pro', 'Mensual Pro',
   'Contenido mensual y administración de redes.',
   4500.00, 6, '2026-09-01', '2027-02-28', TRUE),
  (5, 6, 'CTR-2026-006', 'Contrato Básico', 'Básico',
   'Diseño de contenido para redes sociales.',
   3000.00, 6, '2026-08-01', '2027-01-31', FALSE);

INSERT INTO servicios_contrato
  (id, contrato_id, nombre, descripcion, cantidad, unidad, frecuencia, tipo)
VALUES
  (1, 1, 'Edición de video', 'Reels y TikToks editados con subtítulos y colorización', 4, 'videos', 'Por mes', 'incluido'),
  (2, 1, 'Historia de Instagram', 'Historias diseñadas para promociones, lanzamientos y encuestas', 20, 'historias', 'Por mes', 'incluido'),
  (3, 1, 'Diseño de publicaciones', 'Carruseles y piezas gráficas para Instagram y Facebook', 12, 'posts', 'Por mes', 'incluido'),
  (4, 1, 'Gestión de pauta Meta Ads', 'Configuración, segmentación y optimización semanal de anuncios', 1, 'campaña', 'Por mes', 'adicional');

INSERT INTO pagos_contrato
  (id, contrato_id, nombre_etapa, servicio_asociado, monto, fecha_estimada, fecha_cobro, estado)
VALUES
  (1, 1, 'Etapa 1 · Inicio de contrato', 'Edición de video + Historias IG', 2000.00, '2026-08-05', '2026-08-05', 'cobrado'),
  (2, 1, 'Etapa 2 · Entrega mes 2', 'Diseño de posts + Meta Ads', 2000.00, '2026-09-05', '2026-09-05', 'cobrado'),
  (3, 1, 'Etapa 3 · Entrega mes 3', 'Paquete completo mensual', 1500.00, '2026-10-05', NULL, 'pendiente'),
  (4, 1, 'Etapa 4 · Cierre campaña', 'Reporte final + Pauta cierre', 1000.00, '2026-11-05', NULL, 'pendiente'),
  (5, 2, 'Pago recibido', 'Plan Pauta + Redes', 4200.00, '2026-11-05', '2026-11-05', 'cobrado'),
  (6, 2, 'Saldo pendiente', 'Plan Pauta + Redes', 1800.00, '2026-12-10', NULL, 'pendiente'),
  (7, 3, 'Pago recibido', 'Plan Básico', 1200.00, '2026-11-05', '2026-11-05', 'cobrado'),
  (8, 3, 'Saldo pendiente', 'Plan Básico', 1800.00, '2026-12-05', NULL, 'pendiente'),
  (9, 4, 'Pago recibido', 'Plan Mensual Pro', 600.00, '2026-11-05', '2026-11-05', 'cobrado'),
  (10, 4, 'Saldo pendiente', 'Plan Mensual Pro', 3900.00, '2026-12-03', NULL, 'pendiente'),
  (11, 5, 'Pago total', 'Plan Básico', 3000.00, '2026-11-05', '2026-11-05', 'cobrado');

INSERT INTO publicidades
  (id, cliente_id, nombre, inversion_total, costo_total, fecha_inicio, fecha_cierre, estado)
VALUES
  (1, 1, 'Campaña Día de la Madre', 600.00, 450.00, '2026-12-01', '2026-12-15', 'Activa'),
  (2, 2, 'Pauta Facebook Ads Diciembre', 900.00, 720.00, '2026-12-01', '2026-12-30', 'En revisión'),
  (3, 4, 'Volantes Zona Centro', 300.00, 250.00, '2026-12-02', '2026-12-08', 'Pausada'),
  (4, 3, 'Instagram Reels Navidad', 1200.00, 980.00, '2026-11-20', '2026-12-24', 'Activa'),
  (5, 1, 'Black Friday Google Ads', 850.00, 840.00, '2026-11-21', '2026-11-30', 'Finalizada'),
  (6, 2, 'Lanzamiento menú de temporada', 500.00, 420.00, '2026-11-01', '2026-11-14', 'Finalizada'),
  (7, 3, 'TikTok Ads Año Nuevo', 700.00, 620.00, '2027-01-02', '2027-01-31', 'En revisión'),
  (8, 4, 'Banner vía pública Enero', 1500.00, 1350.00, '2027-01-05', '2027-02-04', 'En revisión');

INSERT INTO nominas (id, personal_id, periodo, salario_base, salario_pagado) VALUES
  (1, 1, '2026-12-01', 3200.00, 2500.00),
  (2, 2, '2026-12-01', 4000.00, 4000.00),
  (3, 3, '2026-12-01', 3800.00, 3000.00),
  (4, 4, '2026-12-01', 4200.00, 2500.00);

INSERT INTO horarios_semanales
  (personal_id, dia_semana, trabaja, hora_entrada, hora_salida)
VALUES
  (1, 1, TRUE, '09:00', '18:00'), (1, 2, TRUE, '09:00', '18:00'),
  (1, 3, TRUE, '09:00', '18:00'), (1, 4, TRUE, '09:00', '18:00'),
  (1, 5, TRUE, '09:00', '18:00'), (1, 6, TRUE, '09:00', '13:00'),
  (1, 7, FALSE, NULL, NULL),
  (2, 1, TRUE, '09:00', '18:00'), (2, 2, TRUE, '09:00', '18:00'),
  (2, 3, TRUE, '09:00', '18:00'), (2, 4, TRUE, '09:00', '18:00'),
  (2, 5, TRUE, '09:00', '18:00'), (2, 6, TRUE, '09:00', '13:00'),
  (2, 7, FALSE, NULL, NULL),
  (3, 1, TRUE, '09:00', '18:00'), (3, 2, TRUE, '09:00', '18:00'),
  (3, 3, TRUE, '09:00', '18:00'), (3, 4, TRUE, '09:00', '18:00'),
  (3, 5, TRUE, '09:00', '18:00'), (3, 6, TRUE, '09:00', '13:00'),
  (3, 7, FALSE, NULL, NULL),
  (4, 1, TRUE, '09:00', '18:00'), (4, 2, TRUE, '09:00', '18:00'),
  (4, 3, TRUE, '09:00', '18:00'), (4, 4, TRUE, '09:00', '18:00'),
  (4, 5, TRUE, '09:00', '18:00'), (4, 6, TRUE, '09:00', '13:00'),
  (4, 7, FALSE, NULL, NULL);

INSERT INTO asistencias (personal_id, fecha, estado, hora_llegada, detalle) VALUES
  (1, '2026-12-02', 'pendiente', NULL, NULL),
  (2, '2026-12-02', 'llego', '08:54', NULL),
  (3, '2026-12-02', 'no-llego', NULL, '> 30 min'),
  (4, '2026-12-02', 'llego', '09:12', NULL);

INSERT INTO adelantos (id, personal_id, nomina_id, motivo, monto, fecha, estado) VALUES
  (1, 1, 1, 'Adelanto quincena', 250.00, '2026-11-25', 'pendiente'),
  (2, 1, 1, 'Emergencia médica', 150.00, '2026-11-10', 'descontado');

INSERT INTO descuentos_personal
  (id, personal_id, nomina_id, motivo, observacion, monto, fecha, estado)
VALUES
  (1, 1, 1, 'Atraso > 30 min (x2)', 'Dos atrasos mayores a treinta minutos', 80.00, '2026-11-18', 'aplicado'),
  (2, 1, 1, 'Falta sin aviso', NULL, 40.00, '2026-11-04', 'aplicado');

INSERT INTO horas_extra (id, personal_id, nomina_id, actividad, horas, monto, fecha) VALUES
  (1, 1, 1, 'Edición evento cliente', 4.00, 110.00, '2026-11-22'),
  (2, 1, 1, 'Cobertura pauta noche', 2.00, 60.00, '2026-11-12');

INSERT INTO movimientos_caja
  (id, detalle, tipo, flujo, monto, fecha_hora, registrado_por_usuario_id)
VALUES
  (1, 'Pasajes visita a clientes zona sur', 'Pasaje', 'Egreso', 35.00, '2026-10-08 09:15:00', 2),
  (2, 'Papel y tinta para impresora', 'Insumos', 'Egreso', 180.00, '2026-10-14 16:40:00', 3),
  (3, 'Reposición fondo de caja chica', 'Insumos', 'Ingreso', 1500.00, '2026-10-01 08:30:00', 1),
  (4, 'Pasaje micro de la semana', 'Pasaje', 'Egreso', 2.00, '2026-11-27 14:20:00', 1),
  (5, 'Pago por adelantado servicio', 'Emergencia', 'Egreso', 240.00, '2026-11-14 12:30:00', 3),
  (6, 'Taxi sesión de fotos Boutique Laura', 'Pasaje', 'Egreso', 30.00, '2026-11-05 10:05:00', 4),
  (7, 'Baterías para micrófonos', 'Insumos', 'Egreso', 85.00, '2026-11-19 11:45:00', 2),
  (8, 'Pasajes grabación Restaurante El Sol', 'Pasaje', 'Egreso', 24.00, '2026-12-01 08:50:00', 4),
  (9, 'Reparación urgente de router', 'Emergencia', 'Egreso', 215.00, '2026-12-01 15:10:00', 1),
  (10, 'Material de oficina', 'Insumos', 'Egreso', 250.00, '2026-12-02 09:00:00', 2),
  (11, 'Reposición fondo de caja chica', 'Insumos', 'Ingreso', 1200.00, '2026-12-01 08:00:00', 1),
  (12, 'Pasaje entrega de volantes', 'Pasaje', 'Egreso', 6.00, '2026-12-02 08:20:00', 3),
  (13, 'Pasajes evento de lanzamiento', 'Pasaje', 'Egreso', 60.00, '2027-01-10 09:00:00', 4),
  (14, 'Insumos para stand publicitario', 'Insumos', 'Egreso', 320.00, '2027-01-12 14:00:00', 2);
```

## Notas de integración

- Los importes se guardan en `DECIMAL`, no en coma flotante. En la UI los saldos se calculan sumando etapas de pago y movimientos de nómina.
- La nómina pendiente del panel se obtiene como `salario_base - salario_pagado`; el neto estimado del detalle suma horas extra y resta adelantos y descuentos aplicados.
- `usuarios.hash_contrasena` queda nulo y las cuentas de muestra inactivas. Al implementar autenticación, guardar hashes generados con una librería segura; nunca almacenar contraseñas en texto plano.
- El filtro mensual usa los campos de fecha de cada módulo; los estados y categorías corresponden a las opciones de los formularios actuales.
