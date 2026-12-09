import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { prisma } from './config/prisma.js';
import { UPLOADS_DIR } from './config/upload.js';
import clientsRouter from './routes/clients.routes.js';
import equipmentsRouter from './routes/equipments.routes.js';
import auditLogsRouter from './routes/auditLogs.routes.js';
import uploadsRouter from './routes/uploads.routes.js';
import sgcDocumentTypesRouter from './routes/sgcDocumentTypes.routes.js';
import sgcDocumentsRouter from './routes/sgcDocuments.routes.js';
import calibrationReportsRouter from './routes/calibrationReports.routes.js';
import appSettingsRouter from './routes/appSettings.routes.js';
import {
  calibrationsRouter,
  maintenancesRouter,
  acquisitionsRouter,
  verificationsRt008Router,
  servicesCatalogRouter,
  mobilizationZonesRouter,
  quotationsRouter,
  clientOrdersRouter,
  serviceOrdersRouter,
  samplesRouter,
  labAssaysRouter,
} from './routes/phase2.routes.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Archivos subidos (PDFs, DOCX, imágenes)
app.use('/uploads', express.static(UPLOADS_DIR));

// Salud del servicio y conectividad PostgreSQL
app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      ok: true,
      service: 'lsmch-backend',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      ok: false,
      service: 'lsmch-backend',
      database: 'disconnected',
      error: err.message,
    });
  }
});

// Rutas Fase 1
app.use('/api/clients', clientsRouter);
app.use('/api/equipments', equipmentsRouter);
app.use('/api/audit-logs', auditLogsRouter);
app.use('/api/uploads', uploadsRouter);

// Rutas Fase 2 (13 módulos restantes)
app.use('/api/calibrations', calibrationsRouter);
app.use('/api/calibration-reports', calibrationReportsRouter);
app.use('/api/maintenances', maintenancesRouter);
app.use('/api/acquisitions', acquisitionsRouter);
app.use('/api/verifications-rt008', verificationsRt008Router);
app.use('/api/sgc-document-types', sgcDocumentTypesRouter);
app.use('/api/sgc-documents', sgcDocumentsRouter);
app.use('/api/services-catalog', servicesCatalogRouter);
app.use('/api/mobilization-zones', mobilizationZonesRouter);
app.use('/api/quotations', quotationsRouter);
app.use('/api/client-orders', clientOrdersRouter);
app.use('/api/service-orders', serviceOrdersRouter);
app.use('/api/samples', samplesRouter);
app.use('/api/lab-assays', labAssaysRouter);
app.use('/api/app-settings', appSettingsRouter);

// Manejo centralizado de errores
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err);
  const status = err.status || (err.name === 'MulterError' ? 400 : 500);
  res.status(status).json({
    error: err.message || 'Error interno del servidor',
  });
});

app.listen(PORT, () => {
  console.log(`LSMCH Backend escuchando en http://localhost:${PORT}`);
});
