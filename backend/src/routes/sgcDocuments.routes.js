import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { upload } from '../config/upload.js';
import { persistDataUrlToUploads, resolvePublicFileUrl } from '../utils/fileStorage.js';

const router = Router();

const STRING_FIELDS = [
  'tipoDocReg',
  'code',
  'title',
  'type',
  'typeName',
  'status',
  'fechaEmisionInicial',
  'fechaAprobacion',
  'revision',
  'version',
  'proximaRevision',
  'responsable',
  'format',
  'fileName',
  'fileSize',
  'fileType',
  'filePath',
  'description',
];

const sanitizeRevisionsHistory = (history, codePrefix) => {
  if (!Array.isArray(history)) return history;
  return history.map((entry) => {
    if (!entry || typeof entry !== 'object') return entry;
    const copy = { ...entry };
    if (copy.archivedFileData && typeof copy.archivedFileData === 'string' && copy.archivedFileData.startsWith('data:')) {
      const stored = persistDataUrlToUploads(copy.archivedFileData, copy.archivedFileName || `${codePrefix}-rev`, codePrefix);
      if (stored) {
        copy.archivedFilePath = stored.filePath;
        delete copy.archivedFileData;
      }
    }
    return copy;
  });
};

const pickDocData = (body = {}) => {
  const data = {};
  for (const field of STRING_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = body[field] === null ? null : String(body[field]);
    }
  }

  // Si llega fileData en base64, lo guardamos en backend/uploads/ y persistimos solo filePath
  if (body.fileData !== undefined) {
    if (!body.fileData) {
      data.filePath = '';
    } else {
      const stored = persistDataUrlToUploads(body.fileData, body.fileName || body.code || 'sgc', body.code || 'sgc');
      if (stored) {
        data.filePath = stored.filePath;
        if (!data.fileName && stored.fileName) data.fileName = stored.fileName;
        if (!data.fileSize && stored.fileSize) data.fileSize = stored.fileSize;
        if (!data.fileType && stored.fileType) data.fileType = stored.fileType;
      }
    }
  }

  if (body.revisionsHistory !== undefined) {
    data.revisionsHistory = sanitizeRevisionsHistory(body.revisionsHistory, body.code || 'sgc');
  }

  return data;
};

const formatDocForClient = (req, doc) => {
  if (!doc) return doc;
  const revisionsHistory = Array.isArray(doc.revisionsHistory)
    ? doc.revisionsHistory.map((entry) => {
        if (entry?.archivedFilePath && !entry.archivedFileData) {
          return {
            ...entry,
            archivedFileData: resolvePublicFileUrl(req, entry.archivedFilePath),
          };
        }
        return entry;
      })
    : doc.revisionsHistory;

  return {
    ...doc,
    fileData: doc.filePath ? resolvePublicFileUrl(req, doc.filePath) : '',
    revisionsHistory,
  };
};

// GET /api/sgc-documents
router.get('/', async (req, res, next) => {
  try {
    const docs = await prisma.sgcDocument.findMany({
      orderBy: [{ createdAt: 'desc' }, { code: 'asc' }],
    });
    res.json(docs.map((d) => formatDocForClient(req, d)));
  } catch (err) {
    next(err);
  }
});

// POST /api/sgc-documents
router.post('/', async (req, res, next) => {
  try {
    const id = req.body.id ? String(req.body.id) : `DOC-${Date.now()}`;
    const fields = pickDocData(req.body);
    const saved = await prisma.sgcDocument.upsert({
      where: { id },
      update: fields,
      create: {
        id,
        code: fields.code || id,
        title: fields.title || 'Nuevo Documento SGC',
        type: fields.type || 'DG',
        ...fields,
      },
    });
    res.status(201).json(formatDocForClient(req, saved));
  } catch (err) {
    next(err);
  }
});

// POST /api/sgc-documents/:id/upload (subida directa multipart/form-data vía Multer)
router.post('/:id/upload', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se recibió archivo.' });
    }
    const { id } = req.params;
    const sizeKb = `${Math.max(1, Math.round(req.file.size / 1024))} KB`;
    const filePath = `/uploads/${req.file.filename}`;

    const updated = await prisma.sgcDocument.update({
      where: { id },
      data: {
        fileName: req.file.originalname,
        fileSize: sizeKb,
        fileType: req.file.mimetype,
        filePath,
      },
    });
    res.json(formatDocForClient(req, updated));
  } catch (err) {
    next(err);
  }
});

// POST /api/sgc-documents/import (soporta mode: 'append' | 'replace')
router.post('/import', async (req, res, next) => {
  try {
    const docs = Array.isArray(req.body?.documents) ? req.body.documents : [];
    const mode = req.body?.mode === 'replace' ? 'replace' : 'append';
    if (docs.length === 0) {
      return res.status(400).json({ error: 'Se requiere un arreglo de documentos.' });
    }

    if (mode === 'replace') {
      await prisma.sgcDocument.deleteMany({});
    }

    const saved = [];
    for (let i = 0; i < docs.length; i++) {
      const doc = docs[i];
      const fields = pickDocData(doc);
      const id = doc.id ? String(doc.id) : `DOC-IMP-${Date.now()}-${i}`;
      const rec = await prisma.sgcDocument.upsert({
        where: { id },
        update: fields,
        create: {
          id,
          code: fields.code || id,
          title: fields.title || 'Documento Importado',
          type: fields.type || 'DG',
          ...fields,
        },
      });
      saved.push(formatDocForClient(req, rec));
    }

    res.status(201).json({ count: saved.length, documents: saved });
  } catch (err) {
    next(err);
  }
});

// PUT /api/sgc-documents/:id
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const fields = pickDocData(req.body);
    const existing = await prisma.sgcDocument.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Documento SGC no encontrado', id });
    }
    const updated = await prisma.sgcDocument.update({
      where: { id },
      data: fields,
    });
    res.json(formatDocForClient(req, updated));
  } catch (err) {
    next(err);
  }
});

// DELETE /api/sgc-documents/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await prisma.sgcDocument.deleteMany({ where: { id: req.params.id } });
    res.json({ deleted: result.count > 0, id: req.params.id });
  } catch (err) {
    next(err);
  }
});

// POST /api/sgc-documents/bulk-delete
router.post('/bulk-delete', async (req, res, next) => {
  try {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(String) : [];
    if (ids.length === 0) {
      return res.status(400).json({ error: 'Se requiere un arreglo de IDs.' });
    }
    const result = await prisma.sgcDocument.deleteMany({ where: { id: { in: ids } } });
    res.json({ deletedCount: result.count });
  } catch (err) {
    next(err);
  }
});

export default router;
