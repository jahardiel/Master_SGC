-- CreateTable
CREATE TABLE "equipments" (
    "id" TEXT NOT NULL,
    "code" TEXT,
    "no_activo_utp" TEXT,
    "name" TEXT NOT NULL,
    "category" TEXT,
    "fabricante" TEXT,
    "brand" TEXT,
    "model" TEXT,
    "serial" TEXT,
    "capacidad" TEXT,
    "rangos" TEXT,
    "software_version" TEXT,
    "location" TEXT,
    "responsible" TEXT,
    "metodo_mantenimiento" TEXT,
    "metodo_calibracion" TEXT,
    "periodo_calibracion" TEXT,
    "last_calibration_date" TEXT,
    "next_calibration_date" TEXT,
    "calibrado_por" TEXT,
    "material_referencia" TEXT,
    "status" TEXT DEFAULT 'Operativo',
    "photo" TEXT,
    "certificate_no" TEXT,
    "last_certificate" TEXT,
    "specifications" JSONB,
    "certificate_file" JSONB,
    "calibration_certificates" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "equipments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "calibrations" (
    "id" TEXT NOT NULL,
    "equipment_id" TEXT,
    "equipment_code" TEXT,
    "no_activo_utp" TEXT,
    "brand_model" TEXT,
    "equipment_name" TEXT,
    "rango_puntos_calibracion" TEXT,
    "calibrado_por" TEXT,
    "frequency_months" INTEGER,
    "date" TEXT,
    "next_date" TEXT,
    "type" TEXT,
    "certificate_no" TEXT,
    "result" TEXT,
    "uncertainty" TEXT,
    "status" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "calibrations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "calibration_reports" (
    "id" TEXT NOT NULL,
    "equipment_id" TEXT,
    "internal_id" TEXT,
    "equipment_name" TEXT,
    "no_activo_utp" TEXT,
    "fecha_recepcion" TEXT,
    "certificate_no" TEXT,
    "fecha_calibracion" TEXT,
    "recibido_por" TEXT,
    "calibrado_por" TEXT,
    "file_name" TEXT,
    "file_size" TEXT,
    "file_type" TEXT,
    "file_path" TEXT,
    "file_upload_date" TEXT,
    "revision_rt056" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "calibration_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenances" (
    "id" TEXT NOT NULL,
    "equipment_id" TEXT,
    "equipment_code" TEXT,
    "equipment_name" TEXT,
    "type" TEXT,
    "date" TEXT,
    "technician" TEXT,
    "provider" TEXT,
    "description" TEXT,
    "parts_replaced" TEXT,
    "cost" TEXT,
    "next_date" TEXT,
    "status" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "maintenances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "acquisitions" (
    "id" TEXT NOT NULL,
    "fecha_recepcion" TEXT,
    "nombre_equipo_bien" TEXT,
    "no_activo_utp" TEXT,
    "fondos_de" TEXT,
    "especificacion_marca" TEXT,
    "especificacion_descripcion" TEXT,
    "especificacion_catalogo" TEXT,
    "especificacion_proveedor" TEXT,
    "evaluado_por" TEXT,
    "area_almacenaje" TEXT,
    "no_id_asignado" TEXT,
    "recibido_por" TEXT,
    "generado_por" TEXT,
    "revisado_por" TEXT,
    "aprobado_por" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "acquisitions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verifications_rt008" (
    "id" TEXT NOT NULL,
    "tipo_fondo" TEXT,
    "orden_compra_no" TEXT,
    "solicitud_no" TEXT,
    "tipo_bien_adquirido" TEXT,
    "nombre_bien_adquirido" TEXT,
    "marca" TEXT,
    "modelo" TEXT,
    "serie" TEXT,
    "proveedor" TEXT,
    "fecha_recibido" TEXT,
    "id_asignado" TEXT,
    "checklist" JSONB,
    "dictamen" TEXT,
    "observaciones" TEXT,
    "verificado_por" TEXT,
    "fecha_verificado" TEXT,
    "revisado_por" TEXT,
    "fecha_revisado" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "verifications_rt008_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sgc_document_types" (
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "prefix" TEXT NOT NULL,
    "color" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sgc_document_types_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "sgc_documents" (
    "id" TEXT NOT NULL,
    "tipo_doc_reg" TEXT,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "type_name" TEXT,
    "status" TEXT DEFAULT 'V',
    "fecha_emision_inicial" TEXT,
    "fecha_aprobacion" TEXT,
    "revision" TEXT,
    "version" TEXT,
    "proxima_revision" TEXT,
    "responsable" TEXT,
    "format" TEXT,
    "file_name" TEXT,
    "file_size" TEXT,
    "file_type" TEXT,
    "file_path" TEXT,
    "description" TEXT,
    "revisions_history" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sgc_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clients" (
    "id" TEXT NOT NULL,
    "nombre_empresa" TEXT NOT NULL,
    "ruc" TEXT,
    "dv" TEXT,
    "contacto_nombre" TEXT,
    "responsable_proyecto" TEXT,
    "cargo" TEXT,
    "telefono" TEXT,
    "celular" TEXT,
    "email" TEXT,
    "direccion" TEXT,
    "tipo_cliente" TEXT,
    "categoria" TEXT,
    "fecha_registro" TEXT,
    "notas" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "clients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "services_catalog" (
    "id" TEXT NOT NULL,
    "codigo_ensayo" TEXT,
    "nombre" TEXT NOT NULL,
    "area" TEXT,
    "norma" TEXT,
    "precio_unitario" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "tiempo_entrega_dias" INTEGER,
    "muestra_requerida" TEXT,
    "descripcion" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "services_catalog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mobilization_zones" (
    "id" TEXT NOT NULL,
    "zona" TEXT NOT NULL,
    "lugar" TEXT NOT NULL,
    "precio" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mobilization_zones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quotations" (
    "id" TEXT NOT NULL,
    "numero_cotizacion" TEXT,
    "numero_corto" TEXT,
    "anio" TEXT,
    "client_id" TEXT,
    "client_nombre" TEXT,
    "client_ruc" TEXT,
    "client_dv" TEXT,
    "client_contacto" TEXT,
    "client_responsable" TEXT,
    "client_telefono" TEXT,
    "client_email" TEXT,
    "client_direccion" TEXT,
    "proyecto" TEXT,
    "ubicacion" TEXT,
    "fecha" TEXT,
    "validez_dias" INTEGER,
    "items" JSONB,
    "subtotal" DOUBLE PRECISION DEFAULT 0,
    "movilizacion_lugar" TEXT,
    "movilizacion_monto" DOUBLE PRECISION DEFAULT 0,
    "viaticos_monto" DOUBLE PRECISION DEFAULT 0,
    "itbms_aplica" BOOLEAN DEFAULT true,
    "itbms_monto" DOUBLE PRECISION DEFAULT 0,
    "total" DOUBLE PRECISION DEFAULT 0,
    "cotizado_por" TEXT,
    "status" TEXT DEFAULT 'Borrador',
    "observaciones" TEXT,
    "creado_por" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "quotations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "client_orders" (
    "id" TEXT NOT NULL,
    "numero_pedido" TEXT,
    "fecha_pedido" TEXT,
    "cotizacion_id" TEXT,
    "numero_cotizacion" TEXT,
    "pasa_a_cotizacion" TEXT,
    "client_id" TEXT,
    "client_nombre" TEXT,
    "client_direccion" TEXT,
    "client_ruc" TEXT,
    "client_dv" TEXT,
    "proyecto" TEXT,
    "ubicacion_proyecto" TEXT,
    "client_telefono" TEXT,
    "client_contacto" TEXT,
    "client_celular" TEXT,
    "client_email" TEXT,
    "observaciones" TEXT,
    "atendido_por" TEXT,
    "items" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "client_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "service_orders" (
    "id" TEXT NOT NULL,
    "numero_orden" TEXT,
    "cotizacion_id" TEXT,
    "numero_cotizacion" TEXT,
    "client_id" TEXT,
    "client_nombre" TEXT,
    "client_ruc" TEXT,
    "client_dv" TEXT,
    "client_contacto" TEXT,
    "client_telefono" TEXT,
    "client_email" TEXT,
    "client_direccion" TEXT,
    "proyecto" TEXT,
    "ubicacion_proyecto" TEXT,
    "responsable_proyecto" TEXT,
    "fecha_orden" TEXT,
    "fecha_entrega_estimada" TEXT,
    "monto_total" DOUBLE PRECISION DEFAULT 0,
    "costo_total" DOUBLE PRECISION DEFAULT 0,
    "estado" TEXT DEFAULT 'En Proceso',
    "responsable_tecnico" TEXT,
    "aprobado_por" TEXT,
    "cantidad_informes" INTEGER DEFAULT 1,
    "informe_lsmch" TEXT,
    "informes_list" JSONB,
    "muestras_asociadas" JSONB,
    "items" JSONB,
    "metodologia" TEXT,
    "observaciones" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "service_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "samples" (
    "id" TEXT NOT NULL,
    "code" TEXT,
    "fecha_recepcion" TEXT,
    "fecha_estimada_entrega" TEXT,
    "cliente" TEXT,
    "proyecto" TEXT,
    "tipo_material" TEXT,
    "ensayo_solicitado" TEXT,
    "cantidad" TEXT,
    "ubicacion_lab" TEXT,
    "tecnico_asignado" TEXT,
    "responsable_recepcion" TEXT,
    "status" TEXT DEFAULT 'Recibida',
    "observaciones" TEXT,
    "cadena_custodia" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "samples_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "timestamp" TEXT NOT NULL,
    "user" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "details" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);
