import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { upload } from '../config/upload.js';
import { persistDataUrlToUploads, resolvePublicFileUrl } from '../utils/fileStorage.js';

const router = Router();

const STRING_FIELDS = [
  'equipmentId',
  'internalId',
  'equipmentName',
  'noActivoUtp',
  'fechaRecepcion',
  'certificateNo',
  'fechaCalibracion',
  'recibidoPor',
  'calibradoPor',
  'fileName',
  'fileSize',
  'fileType',
  'filePath',
  'fileUploadDate',
];

const pickReportData = (body = {}) => {
  const data = {};
  for (const field of STRING_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = body[field] === null ? null : String(body[field]);
    }
  }

  if (body.fileData !== undefined) {
    if (!body.fileData) {
      data.filePath = '';
    } else {
      const stored = persistDataUrlToUploads(
        body.fileData,
        body.fileName || `Certificado-${body.certificateNo || 'RT056'}.pdf`,
        'cert'
      );
      if (stored) {
        data.filePath = stored.filePath;
        if (!data.fileName && stored.fileName) data.fileName = stored.fileName;
        if (!data.fileSize && stored.fileSize) data.fileSize = stored.fileSize;
        if (!data.fileType && stored.fileType) data.fileType = stored.fileType;
      }
    }
  }

  if (body.revisionRt056 !== undefined) {
    data.revisionRt056 = body.revisionRt056;
  }

  return data;
};

const formatReportForClient = (req, rep) => {
  if (!rep) return rep;
  return {
    ...rep,
    fileData: rep.filePath ? resolvePublicFileUrl(req, rep.filePath) : '',
  };
};

// GET /api/calibration-reports
router.get('/', async (req, res, next) => {
  try {
    const reports = await prisma.calibrationReport.findMany({
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    });
    res.json(reports.map((r) => formatReportForClient(req, r)));
  } catch (err) {
    next(err);
  }
});

// POST /api/calibration-reports
router.post('/', async (req, res, next) => {
  try {
    const id = req.body.id ? String(req.body.id) : `CR-${Date.now()}`;
    const fields = pickReportData(req.body);
    const saved = await prisma.calibrationReport.upsert({
      where: { id },
      update: fields,
      create: { id, ...fields },
    });
    res.status(201).json(formatReportForClient(req, saved));
  } catch (err) {
    next(err);
  }
});

// POST /api/calibration-reports/:id/upload (Multer directo)
router.post('/:id/upload', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se recibió archivo.' });
    }
    const { id } = req.params;
    const sizeKb = `${Math.max(1, Math.round(req.file.size / 1024))} KB`;
    const filePath = `/uploads/${req.file.filename}`;

    const updated = await prisma.calibrationReport.update({
      where: { id },
      data: {
        fileName: req.file.originalname,
        fileSize: sizeKb,
        fileType: req.file.mimetype,
        filePath,
        fileUploadDate: new Date().toISOString(),
      },
    });
    res.json(formatReportForClient(req, updated));
  } catch (err) {
    next(err);
  }
});

// PUT /api/calibration-reports/:id
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const fields = pickReportData(req.body);
    const existing = await prisma.calibrationReport.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Informe de calibración no encontrado', id });
    }
    const updated = await prisma.calibrationReport.update({
      where: { id },
      data: fields,
    });
    res.json(formatReportForClient(req, updated));
  } catch (err) {
    next(err);
  }
});

// DELETE /api/calibration-reports/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await prisma.calibrationReport.deleteMany({ where: { id: req.params.id } });
    res.json({ deleted: result.count > 0, id: req.params.id });
  } catch (err) {
    next(err);
  }
});

// POST /api/calibration-reports/bulk-delete
router.post('/bulk-delete', async (req, res, next) => {
  try {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(String) : [];
    if (ids.length === 0) {
      return res.status(400).json({ error: 'Se requiere un arreglo de IDs.' });
    }
    const result = await prisma.calibrationReport.deleteMany({ where: { id: { in: ids } } });
    res.json({ deletedCount: result.count });
  } catch (err) {
    next(err);
  }
});

export default router;
