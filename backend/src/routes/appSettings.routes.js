import { Router } from 'express';
import { prisma } from '../config/prisma.js';

const router = Router();

// GET /api/app-settings -> retorna objeto { [key]: value }
router.get('/', async (_req, res, next) => {
  try {
    const rows = await prisma.appSetting.findMany();
    const map = {};
    for (const row of rows) {
      map[row.key] = row.value;
    }
    res.json(map);
  } catch (err) {
    next(err);
  }
});

// PUT /api/app-settings/:key -> guarda { value }
router.put('/:key', async (req, res, next) => {
  try {
    const key = String(req.params.key || '').trim();
    if (!key) {
      return res.status(400).json({ error: 'Se requiere una clave válida.' });
    }
    if (req.body?.value === undefined) {
      return res.status(400).json({ error: 'Se requiere el campo "value".' });
    }

    const saved = await prisma.appSetting.upsert({
      where: { key },
      update: { value: req.body.value },
      create: { key, value: req.body.value },
    });
    res.json(saved);
  } catch (err) {
    next(err);
  }
});

export default router;
