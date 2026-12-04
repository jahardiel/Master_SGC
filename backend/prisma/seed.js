import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import {
  INITIAL_EQUIPMENT,
  INITIAL_CALIBRATIONS,
  INITIAL_CALIBRATION_REPORTS,
  INITIAL_MAINTENANCES,
  INITIAL_ACQUISITIONS,
  INITIAL_VERIFICATIONS_RT008,
  SGC_DOCUMENT_TYPES,
  INITIAL_SGC_DOCUMENTS,
  INITIAL_CLIENTS,
  INITIAL_SERVICES_CATALOG,
  MOVILIZACION_ZONAS_CATALOG,
  INITIAL_QUOTATIONS,
  INITIAL_CLIENT_ORDERS,
  INITIAL_SERVICE_ORDERS,
  INITIAL_SAMPLES,
  INITIAL_AUDIT_LOGS,
} from '../../src/data/initialData.js';

const prisma = new PrismaClient();

async function main() {
  console.log('Sembrando las 16 tablas de GeoLab Pro (LSMCH) en PostgreSQL...');

  // 1. Clients
  for (const client of INITIAL_CLIENTS) {
    await prisma.client.upsert({
      where: { id: client.id },
      update: {},
      create: {
        id: client.id,
        nombreEmpresa: client.nombreEmpresa || 'Sin Nombre',
        ruc: client.ruc ?? '',
        dv: client.dv ?? '',
        contactoNombre: client.contactoNombre ?? '',
        responsableProyecto: client.responsableProyecto ?? client.contactoNombre ?? '',
        cargo: client.cargo ?? '',
        telefono: client.telefono ?? '',
        celular: client.celular ?? '',
        email: client.email ?? '',
        direccion: client.direccion ?? '',
        tipoCliente: client.tipoCliente ?? 'Empresa Privada',
        categoria: client.categoria ?? 'Frecuente',
        fechaRegistro: client.fechaRegistro ?? '',
        notas: client.notas ?? '',
      },
    });
  }

  // 2. Equipments
  for (const eq of INITIAL_EQUIPMENT) {
    await prisma.equipment.upsert({
      where: { id: eq.id },
      update: {},
      create: {
        id: eq.id,
        code: eq.code ?? '',
        noActivoUtp: eq.noActivoUtp ?? 'No Aplica',
        name: eq.name || 'Sin Nombre',
        category: eq.category ?? '',
        fabricante: eq.fabricante ?? '',
        brand: eq.brand ?? '',
        model: eq.model ?? '',
        serial: eq.serial ?? '',
        capacidad: eq.capacidad ?? '',
        rangos: eq.rangos ?? '',
        softwareVersion: eq.softwareVersion ?? '',
        location: eq.location ?? '',
        responsible: eq.responsible ?? '',
        metodoMantenimiento: eq.metodoMantenimiento ?? '',
        metodoCalibracion: eq.metodoCalibracion ?? '',
        periodoCalibracion: eq.periodoCalibracion ?? '',
        lastCalibrationDate: eq.lastCalibrationDate ?? '',
        nextCalibrationDate: eq.nextCalibrationDate ?? '',
        calibradoPor: eq.calibradoPor ?? '',
        materialReferencia: eq.materialReferencia ?? '',
        status: eq.status ?? 'Operativo',
        photo: eq.photo ?? '',
        certificateNo: eq.certificateNo ?? '',
        lastCertificate: eq.lastCertificate ?? '',
        specifications: eq.specifications ?? {},
        certificateFile: eq.certificateFile ?? null,
        calibrationCertificates: eq.calibrationCertificates ?? [],
      },
    });
  }

  // 3. Calibrations
  for (const cal of INITIAL_CALIBRATIONS) {
    await prisma.calibration.upsert({
      where: { id: cal.id },
      update: {},
      create: {
        id: cal.id,
        equipmentId: cal.equipmentId ?? '',
        equipmentCode: cal.equipmentCode ?? '',
        noActivoUtp: cal.noActivoUtp ?? '',
        brandModel: cal.brandModel ?? '',
        equipmentName: cal.equipmentName ?? '',
        rangoPuntosCalibracion: cal.rangoPuntosCalibracion ?? '',
        calibradoPor: cal.calibradoPor ?? '',
        frequencyMonths: cal.frequencyMonths ? parseInt(cal.frequencyMonths, 10) : 12,
        date: cal.date ?? '',
        nextDate: cal.nextDate ?? '',
        type: cal.type ?? '',
        certificateNo: cal.certificateNo ?? '',
        result: cal.result ?? '',
        uncertainty: cal.uncertainty ?? '',
        status: cal.status ?? '',
      },
    });
  }

  // 4. Calibration Reports
  for (const rep of INITIAL_CALIBRATION_REPORTS) {
    await prisma.calibrationReport.upsert({
      where: { id: rep.id },
      update: {},
      create: {
        id: rep.id,
        equipmentId: rep.equipmentId ?? '',
        internalId: rep.internalId ?? '',
        equipmentName: rep.equipmentName ?? '',
        noActivoUtp: rep.noActivoUtp ?? 'No Aplica',
        fechaRecepcion: rep.fechaRecepcion ?? '',
        certificateNo: rep.certificateNo ?? '',
        fechaCalibracion: rep.fechaCalibracion ?? '',
        recibidoPor: rep.recibidoPor ?? '',
        calibradoPor: rep.calibradoPor ?? '',
        fileName: rep.fileName ?? '',
        fileSize: rep.fileSize ?? '',
        fileType: rep.fileType ?? '',
        filePath: rep.filePath ?? '',
        fileUploadDate: rep.fileUploadDate ?? '',
        revisionRt056: rep.revisionRt056 ?? null,
      },
    });
  }

  // 5. Maintenances
  for (const mnt of INITIAL_MAINTENANCES) {
    await prisma.maintenance.upsert({
      where: { id: mnt.id },
      update: {},
      create: {
        id: mnt.id,
        equipmentId: mnt.equipmentId ?? '',
        equipmentCode: mnt.equipmentCode ?? '',
        equipmentName: mnt.equipmentName ?? '',
        type: mnt.type ?? '',
        date: mnt.date ?? '',
        technician: mnt.technician ?? '',
        provider: mnt.provider ?? '',
        description: mnt.description ?? '',
        partsReplaced: mnt.partsReplaced ?? '',
        cost: mnt.cost ?? '',
        nextDate: mnt.nextDate ?? '',
        status: mnt.status ?? '',
      },
    });
  }

  // 6. Acquisitions
  for (const acq of INITIAL_ACQUISITIONS) {
    await prisma.acquisition.upsert({
      where: { id: acq.id },
      update: {},
      create: {
        id: acq.id,
        fechaRecepcion: acq.fechaRecepcion ?? '',
        nombreEquipoBien: acq.nombreEquipoBien ?? '',
        noActivoUtp: acq.noActivoUtp ?? '',
        fondosDe: acq.fondosDe ?? '',
        especificacionMarca: acq.especificacionMarca ?? '',
        especificacionDescripcion: acq.especificacionDescripcion ?? '',
        especificacionCatalogo: acq.especificacionCatalogo ?? '',
        especificacionProveedor: acq.especificacionProveedor ?? '',
        evaluadoPor: acq.evaluadoPor ?? '',
        areaAlmacenaje: acq.areaAlmacenaje ?? '',
        noIdAsignado: acq.noIdAsignado ?? '',
        recibidoPor: acq.recibidoPor ?? '',
        generadoPor: acq.generadoPor ?? '',
        revisadoPor: acq.revisadoPor ?? '',
        aprobadoPor: acq.aprobadoPor ?? '',
      },
    });
  }

  // 7. Verifications RT-008
  for (const ver of INITIAL_VERIFICATIONS_RT008) {
    await prisma.verificationRt008.upsert({
      where: { id: ver.id },
      update: {},
      create: {
        id: ver.id,
        tipoFondo: ver.tipoFondo ?? '',
        ordenCompraNo: ver.ordenCompraNo ?? '',
        solicitudNo: ver.solicitudNo ?? '',
        tipoBienAdquirido: ver.tipoBienAdquirido ?? '',
        nombreBienAdquirido: ver.nombreBienAdquirido ?? '',
        marca: ver.marca ?? '',
        modelo: ver.modelo ?? '',
        serie: ver.serie ?? '',
        proveedor: ver.proveedor ?? '',
        fechaRecibido: ver.fechaRecibido ?? '',
        idAsignado: ver.idAsignado ?? '',
        checklist: ver.checklist ?? {},
        dictamen: ver.dictamen ?? '',
        observaciones: ver.observaciones ?? '',
        verificadoPor: ver.verificadoPor ?? '',
        fechaVerificado: ver.fechaVerificado ?? '',
        revisadoPor: ver.revisadoPor ?? '',
        fechaRevisado: ver.fechaRevisado ?? '',
      },
    });
  }

  // 8. SGC Document Types
  for (const typeObj of Object.values(SGC_DOCUMENT_TYPES)) {
    await prisma.sgcDocumentType.upsert({
      where: { code: typeObj.code },
      update: {},
      create: {
        code: typeObj.code,
        label: typeObj.label,
        prefix: typeObj.prefix,
        color: typeObj.color ?? '#0284c7',
      },
    });
  }

  // 9. SGC Documents
  for (const doc of INITIAL_SGC_DOCUMENTS) {
    await prisma.sgcDocument.upsert({
      where: { id: doc.id },
      update: {},
      create: {
        id: doc.id,
        tipoDocReg: doc.tipoDocReg ?? 'FA',
        code: doc.code || doc.id,
        title: doc.title || 'Documento SGC',
        type: doc.type || 'DG',
        typeName: doc.typeName ?? '',
        status: doc.status ?? 'V',
        fechaEmisionInicial: doc.fechaEmisionInicial ?? '',
        fechaAprobacion: doc.fechaAprobacion ?? '',
        revision: doc.revision ?? '01',
        version: doc.version ?? '---',
        proximaRevision: doc.proximaRevision ?? '',
        responsable: doc.responsable ?? 'LSMCH',
        format: doc.format ?? 'PDF',
        fileName: doc.fileName ?? '',
        fileSize: doc.fileSize ?? '',
        fileType: doc.fileType ?? '',
        filePath: doc.filePath ?? '',
        description: doc.description ?? '',
        revisionsHistory: doc.revisionsHistory ?? [],
      },
    });
  }

  // 10. Services Catalog
  for (const srv of INITIAL_SERVICES_CATALOG) {
    await prisma.serviceCatalog.upsert({
      where: { id: srv.id },
      update: {
        codigoEnsayo: srv.codigoEnsayo ?? '',
        nombre: srv.nombre || 'Ensayo',
        area: srv.area ?? 'Suelos',
        norma: srv.norma ?? '',
        normas: srv.normas ?? (srv.norma ? [srv.norma] : []),
        precioUnitario: Number(srv.precioUnitario) || 0,
        preciosEscala: srv.preciosEscala ?? [{ min: 1, max: null, precio: Number(srv.precioUnitario) || 0, etiqueta: 'Tarifa única' }],
      },
      create: {
        id: srv.id,
        codigoEnsayo: srv.codigoEnsayo ?? '',
        nombre: srv.nombre || 'Ensayo',
        area: srv.area ?? 'Suelos',
        norma: srv.norma ?? '',
        normas: srv.normas ?? (srv.norma ? [srv.norma] : []),
        precioUnitario: Number(srv.precioUnitario) || 0,
        preciosEscala: srv.preciosEscala ?? [{ min: 1, max: null, precio: Number(srv.precioUnitario) || 0, etiqueta: 'Tarifa única' }],
        tiempoEntregaDias: srv.tiempoEntregaDias ? parseInt(srv.tiempoEntregaDias, 10) : 3,
        muestraRequerida: srv.muestraRequerida ?? '',
        descripcion: srv.descripcion ?? '',
      },
    });
  }

  // 11. Mobilization Zones
  for (let idx = 0; idx < MOVILIZACION_ZONAS_CATALOG.length; idx++) {
    const m = MOVILIZACION_ZONAS_CATALOG[idx];
    const id = `MOB-ZONE-${idx + 1}`;
    await prisma.mobilizationZone.upsert({
      where: { id },
      update: {},
      create: {
        id,
        zona: m.zona,
        lugar: m.lugar,
        precio: Number(m.precio) || 0,
      },
    });
  }

  // 12. Quotations
  for (const q of INITIAL_QUOTATIONS) {
    await prisma.quotation.upsert({
      where: { id: q.id },
      update: {},
      create: {
        id: q.id,
        numeroCotizacion: q.numeroCotizacion ?? '',
        numeroCorto: q.numeroCorto ?? '',
        anio: q.anio ?? '',
        clientId: q.clientId ?? '',
        clientNombre: q.clientNombre ?? '',
        clientRuc: q.clientRuc ?? '',
        clientDv: q.clientDv ?? '',
        clientContacto: q.clientContacto ?? '',
        clientResponsable: q.clientResponsable ?? '',
        clientTelefono: q.clientTelefono ?? '',
        clientEmail: q.clientEmail ?? '',
        clientDireccion: q.clientDireccion ?? '',
        proyecto: q.proyecto ?? '',
        ubicacion: q.ubicacion ?? '',
        fecha: q.fecha ?? '',
        validezDias: q.validezDias ? parseInt(q.validezDias, 10) : 30,
        items: q.items ?? [],
        subtotal: Number(q.subtotal) || 0,
        movilizacionLugar: q.movilizacionLugar ?? '',
        movilizacionMonto: Number(q.movilizacionMonto) || 0,
        viaticosMonto: Number(q.viaticosMonto) || 0,
        itbmsAplica: q.itbmsAplica !== undefined ? Boolean(q.itbmsAplica) : true,
        itbmsMonto: Number(q.itbmsMonto) || 0,
        total: Number(q.total) || 0,
        cotizadoPor: q.cotizadoPor ?? '',
        status: q.status ?? 'Borrador',
        observaciones: q.observaciones ?? '',
        creadoPor: q.creadoPor ?? '',
      },
    });
  }

  // 13. Client Orders
  for (const co of INITIAL_CLIENT_ORDERS) {
    await prisma.clientOrder.upsert({
      where: { id: co.id },
      update: {},
      create: {
        id: co.id,
        numeroPedido: co.numeroPedido ?? '',
        fechaPedido: co.fechaPedido ?? '',
        cotizacionId: co.cotizacionId ?? '',
        numeroCotizacion: co.numeroCotizacion ?? '',
        pasaACotizacion: co.pasaACotizacion ?? 'Sí',
        clientId: co.clientId ?? '',
        clientNombre: co.clientNombre ?? '',
        clientDireccion: co.clientDireccion ?? '',
        clientRuc: co.clientRuc ?? '',
        clientDv: co.clientDv ?? '',
        proyecto: co.proyecto ?? '',
        ubicacionProyecto: co.ubicacionProyecto ?? '',
        clientTelefono: co.clientTelefono ?? '',
        clientContacto: co.clientContacto ?? '',
        clientCelular: co.clientCelular ?? '',
        clientEmail: co.clientEmail ?? '',
        observaciones: co.observaciones ?? '',
        atendidoPor: co.atendidoPor ?? '',
        items: co.items ?? [],
      },
    });
  }

  // 14. Service Orders
  for (const so of INITIAL_SERVICE_ORDERS) {
    await prisma.serviceOrder.upsert({
      where: { id: so.id },
      update: {},
      create: {
        id: so.id,
        numeroOrden: so.numeroOrden ?? '',
        cotizacionId: so.cotizacionId ?? '',
        numeroCotizacion: so.numeroCotizacion ?? '',
        clientId: so.clientId ?? '',
        clientNombre: so.clientNombre ?? '',
        clientRuc: so.clientRuc ?? '',
        clientDv: so.clientDv ?? '',
        clientContacto: so.clientContacto ?? '',
        clientTelefono: so.clientTelefono ?? '',
        clientEmail: so.clientEmail ?? '',
        clientDireccion: so.clientDireccion ?? '',
        proyecto: so.proyecto ?? '',
        ubicacionProyecto: so.ubicacionProyecto ?? '',
        responsableProyecto: so.responsableProyecto ?? '',
        fechaOrden: so.fechaOrden ?? '',
        fechaEntregaEstimada: so.fechaEntregaEstimada ?? '',
        montoTotal: Number(so.montoTotal) || 0,
        costoTotal: Number(so.costoTotal) || 0,
        estado: so.estado ?? 'En Proceso',
        responsableTecnico: so.responsableTecnico ?? '',
        aprobadoPor: so.aprobadoPor ?? '',
        cantidadInformes: so.cantidadInformes ? parseInt(so.cantidadInformes, 10) : 1,
        informeLsmch: so.informeLsmch ?? '',
        informesList: so.informesList ?? [],
        muestrasAsociadas: so.muestrasAsociadas ?? [],
        items: so.items ?? [],
        metodologia: so.metodologia ?? '',
        observaciones: so.observaciones ?? '',
      },
    });
  }

  // 15. Samples
  for (const smp of INITIAL_SAMPLES) {
    await prisma.sample.upsert({
      where: { id: smp.id },
      update: {},
      create: {
        id: smp.id,
        code: smp.code ?? '',
        fechaRecepcion: smp.fechaRecepcion ?? '',
        fechaEstimadaEntrega: smp.fechaEstimadaEntrega ?? '',
        cliente: smp.cliente ?? '',
        proyecto: smp.proyecto ?? '',
        tipoMaterial: smp.tipoMaterial ?? '',
        ensayoSolicitado: smp.ensayoSolicitado ?? '',
        cantidad: smp.cantidad ?? '',
        ubicacionLab: smp.ubicacionLab ?? '',
        tecnicoAsignado: smp.tecnicoAsignado ?? '',
        responsableRecepcion: smp.responsableRecepcion ?? '',
        status: smp.status ?? 'Recibida',
        observaciones: smp.observaciones ?? '',
        cadenaCustodia: smp.cadenaCustodia ?? [],
      },
    });
  }

  // 16. Audit Logs
  for (const log of INITIAL_AUDIT_LOGS) {
    await prisma.auditLog.upsert({
      where: { id: log.id },
      update: {},
      create: {
        id: log.id,
        timestamp: log.timestamp || new Date().toLocaleString('es-PA'),
        user: log.user || 'Sistema',
        role: log.role || 'ADMIN',
        action: log.action || 'INIT',
        details: log.details || '',
      },
    });
  }

  console.log('Semilla completa en las 16 tablas:');
  console.log(`  - clients: ${INITIAL_CLIENTS.length}`);
  console.log(`  - equipments: ${INITIAL_EQUIPMENT.length}`);
  console.log(`  - calibrations: ${INITIAL_CALIBRATIONS.length}`);
  console.log(`  - calibration_reports: ${INITIAL_CALIBRATION_REPORTS.length}`);
  console.log(`  - maintenances: ${INITIAL_MAINTENANCES.length}`);
  console.log(`  - acquisitions: ${INITIAL_ACQUISITIONS.length}`);
  console.log(`  - verifications_rt008: ${INITIAL_VERIFICATIONS_RT008.length}`);
  console.log(`  - sgc_document_types: ${Object.keys(SGC_DOCUMENT_TYPES).length}`);
  console.log(`  - sgc_documents: ${INITIAL_SGC_DOCUMENTS.length}`);
  console.log(`  - services_catalog: ${INITIAL_SERVICES_CATALOG.length}`);
  console.log(`  - mobilization_zones: ${MOVILIZACION_ZONAS_CATALOG.length}`);
  console.log(`  - quotations: ${INITIAL_QUOTATIONS.length}`);
  console.log(`  - client_orders: ${INITIAL_CLIENT_ORDERS.length}`);
  console.log(`  - service_orders: ${INITIAL_SERVICE_ORDERS.length}`);
  console.log(`  - samples: ${INITIAL_SAMPLES.length}`);
  console.log(`  - audit_logs: ${INITIAL_AUDIT_LOGS.length}`);
}

main()
  .catch((err) => {
    console.error('Error ejecutando seed completo:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
