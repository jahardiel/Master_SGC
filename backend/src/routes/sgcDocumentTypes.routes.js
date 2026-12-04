import { Router } from 'express';
import { prisma } from '../config/prisma.js';

const router = Router();

// GET /api/sgc-document-types (retorna mapa { DG: {...}, DT: {...} } y lista)
router.get('/', async (_req, res, next) => {
  try {
    const types = await prisma.sgcDocumentType.findMany({
      orderBy: { code: 'asc' },
    });
    res.json(types);
  } catch (err) {
    next(err);
  }
});

// POST /api/sgc-document-types
router.post('/', async (req, res, next) => {
  try {
    const code = String(req.body.code || '').trim().toUpperCase();
    if (!code) {
      return res.status(400).json({ error: 'El campo "code" es obligatorio.' });
    }

    const payload = {
      label: String(req.body.label || `Documentos ${code}`).trim(),
      prefix: String(req.body.prefix || `${code}-LSMCH`).trim(),
      color: req.body.color ? String(req.body.color) : '#0284c7',
    };

    const saved = await prisma.sgcDocumentType.upsert({
      where: { code },
      update: payload,
      create: { code, ...payload },
    });
    res.status(201).json(saved);
  } catch (err) {
    next(err);
  }
});

// POST /api/sgc-document-types/replace-all
router.post('/replace-all', async (req, res, next) => {
  try {
    const list = Array.isArray(req.body) ? req.body : Object.values(req.body?.types || {});
    await prisma.sgcDocumentType.deleteMany({});
    const saved = [];
    for (const t of list) {
      if (!t?.code) continue;
      const rec = await prisma.sgcDocumentType.create({
        data: {
          code: String(t.code).trim().toUpperCase(),
          label: String(t.label || t.code),
          prefix: String(t.prefix || `${t.code}-LSMCH`),
          color: t.color ? String(t.color) : '#0284c7',
        },
      });
      saved.push(rec);
    }
    res.json({ count: saved.length, items: saved });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/sgc-document-types/:code
router.delete('/:code', async (req, res, next) => {
  try {
    const code = String(req.params.code).trim().toUpperCase();
    const result = await prisma.sgcDocumentType.deleteMany({ where: { code } });
    res.json({ deleted: result.count > 0, code });
  } catch (err) {
    next(err);
  }
});

export default router;
