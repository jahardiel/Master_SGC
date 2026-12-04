import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { persistDataUrlToUploads, resolvePublicFileUrl } from '../utils/fileStorage.js';

const router = Router();

const STRING_FIELDS = [
  'code',
  'noActivoUtp',
  'name',
  'category',
  'fabricante',
  'brand',
  'model',
  'serial',
  'capacidad',
  'rangos',
  'softwareVersion',
  'location',
  'responsible',
  'metodoMantenimiento',
  'metodoCalibracion',
  'periodoCalibracion',
  'lastCalibrationDate',
  'nextCalibrationDate',
  'calibradoPor',
  'materialReferencia',
  'status',
  'photo',
  'certificateNo',
  'lastCertificate',
];

const JSON_FIELDS = ['specifications', 'certificateFile', 'calibrationCertificates'];

const sanitizeCertObj = (certObj) => {
  if (!certObj || typeof certObj !== 'object') return certObj;
  const copy = { ...certObj };
  if (copy.fileData && typeof copy.fileData === 'string' && copy.fileData.startsWith('data:')) {
    const stored = persistDataUrlToUploads(copy.fileData, copy.fileName || `cert-${copy.certificateNo || 'eq'}.pdf`, 'cert');
    if (stored) {
      copy.filePath = stored.filePath;
      delete copy.fileData;
    }
  }
  return copy;
};

const formatCertObj = (req, certObj) => {
  if (!certObj || typeof certObj !== 'object') return certObj;
  if (certObj.filePath && !certObj.fileData) {
    return { ...certObj, fileData: resolvePublicFileUrl(req, certObj.filePath) };
  }
  return certObj;
};

const formatEquipmentForClient = (req, eq) => {
  if (!eq) return eq;
  return {
    ...eq,
    certificateFile: formatCertObj(req, eq.certificateFile),
    calibrationCertificates: Array.isArray(eq.calibrationCertificates)
      ? eq.calibrationCertificates.map((c) => formatCertObj(req, c))
      : eq.calibrationCertificates,
  };
};

const pickEquipmentData = (body = {}) => {
  const data = {};

  for (const field of STRING_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = body[field] === null ? null : String(body[field]);
    }
  }

  for (const field of JSON_FIELDS) {
    if (body[field] !== undefined) {
      if (field === 'certificateFile') {
        data[field] = sanitizeCertObj(body[field]);
      } else if (field === 'calibrationCertificates' && Array.isArray(body[field])) {
        data[field] = body[field].map(sanitizeCertObj);
      } else {
        data[field] = body[field];
      }
    }
  }

  return data;
};

// GET /api/equipments
router.get('/', async (req, res, next) => {
  try {
    const equipments = await prisma.equipment.findMany({
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    });
    res.json(equipments.map((e) => formatEquipmentForClient(req, e)));
  } catch (err) {
    next(err);
  }
});

// GET /api/equipments/:id
router.get('/:id', async (req, res, next) => {
  try {
    const equipment = await prisma.equipment.findUnique({
      where: { id: req.params.id },
    });
    if (!equipment) {
      return res.status(404).json({ error: 'Equipo no encontrado' });
    }
    res.json(formatEquipmentForClient(req, equipment));
  } catch (err) {
    next(err);
  }
});

// POST /api/equipments
router.post('/', async (req, res, next) => {
  try {
    const id = req.body.id ? String(req.body.id) : `EQ-${Date.now()}`;
    const fields = pickEquipmentData(req.body);
    if (!fields.name) {
      fields.name = 'Equipo Sin Nombre';
    }
    if (fields.specifications === undefined) {
      fields.specifications = {};
    }

    const equipment = await prisma.equipment.upsert({
      where: { id },
      update: fields,
      create: {
        id,
        ...fields,
      },
    });
    res.status(201).json(equipment);
  } catch (err) {
    next(err);
  }
});

// POST /api/equipments/bulk
router.post('/bulk', async (req, res, next) => {
  try {
    const items = Array.isArray(req.body) ? req.body : req.body?.equipments;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Se requiere un arreglo de equipos.' });
    }

    const saved = await prisma.$transaction(
      items.map((item, idx) => {
        const id = item.id ? String(item.id) : `EQ-${Date.now()}-${idx}`;
        const fields = pickEquipmentData(item);
        if (!fields.name) {
          fields.name = 'Equipo Sin Nombre';
        }
        if (fields.specifications === undefined) {
          fields.specifications = {};
        }
        return prisma.equipment.upsert({
          where: { id },
          update: fields,
          create: { id, ...fields },
        });
      })
    );

    res.status(201).json({ count: saved.length, equipments: saved });
  } catch (err) {
    next(err);
  }
});

// PUT /api/equipments/:id
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const fields = pickEquipmentData(req.body);

    const existing = await prisma.equipment.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Equipo no encontrado', id });
    }

    const updated = await prisma.equipment.update({
      where: { id },
      data: fields,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/equipments/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await prisma.equipment.deleteMany({
      where: { id: req.params.id },
    });
    res.json({ deleted: result.count > 0, id: req.params.id });
  } catch (err) {
    next(err);
  }
});

// POST /api/equipments/bulk-delete
router.post('/bulk-delete', async (req, res, next) => {
  try {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(String) : [];
    if (ids.length === 0) {
      return res.status(400).json({ error: 'Se requiere un arreglo de IDs.' });
    }
    const result = await prisma.equipment.deleteMany({
      where: { id: { in: ids } },
    });
    res.json({ deletedCount: result.count });
  } catch (err) {
    next(err);
  }
});

export default router;
