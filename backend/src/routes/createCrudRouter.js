import { Router } from 'express';

/**
 * Crea un router CRUD estándar para modelos Prisma con `id String @id`.
 * Incluye: GET /, GET /:id, POST /, POST /bulk, PUT /:id, DELETE /:id, POST /bulk-delete, POST /replace-all
 */
export function createCrudRouter({
  model,
  idPrefix = 'REC',
  stringFields = [],
  intFields = [],
  floatFields = [],
  boolFields = [],
  jsonFields = [],
  requiredDefaults = {},
  bulkKey = 'items',
  orderBy = [{ createdAt: 'desc' }, { id: 'asc' }],
}) {
  const router = Router();

  const pickData = (body = {}) => {
    const data = {};

    for (const f of stringFields) {
      if (body[f] !== undefined) {
        data[f] = body[f] === null ? null : String(body[f]);
      }
    }

    for (const f of intFields) {
      if (body[f] !== undefined) {
        if (body[f] === null || body[f] === '') {
          data[f] = null;
        } else {
          const parsed = parseInt(body[f], 10);
          data[f] = Number.isNaN(parsed) ? 0 : parsed;
        }
      }
    }

    for (const f of floatFields) {
      if (body[f] !== undefined) {
        if (body[f] === null || body[f] === '') {
          data[f] = null;
        } else {
          const parsed = parseFloat(body[f]);
          data[f] = Number.isNaN(parsed) ? 0 : parsed;
        }
      }
    }

    for (const f of boolFields) {
      if (body[f] !== undefined) {
        data[f] = Boolean(body[f]);
      }
    }

    for (const f of jsonFields) {
      if (body[f] !== undefined) {
        data[f] = body[f];
      }
    }

    return data;
  };

  const withDefaults = (fields) => ({
    ...requiredDefaults,
    ...fields,
  });

  // GET /
  router.get('/', async (_req, res, next) => {
    try {
      const records = await model.findMany({ orderBy });
      res.json(records);
    } catch (err) {
      next(err);
    }
  });

  // GET /:id
  router.get('/:id', async (req, res, next) => {
    try {
      const record = await model.findUnique({ where: { id: req.params.id } });
      if (!record) return res.status(404).json({ error: 'Registro no encontrado' });
      res.json(record);
    } catch (err) {
      next(err);
    }
  });

  // POST /
  router.post('/', async (req, res, next) => {
    try {
      const id = req.body.id ? String(req.body.id) : `${idPrefix}-${Date.now()}`;
      const fields = pickData(req.body);
      const saved = await model.upsert({
        where: { id },
        update: fields,
        create: { id, ...withDefaults(fields) },
      });
      res.status(201).json(saved);
    } catch (err) {
      next(err);
    }
  });

  // POST /bulk
  router.post('/bulk', async (req, res, next) => {
    try {
      const list = Array.isArray(req.body) ? req.body : req.body?.[bulkKey] || req.body?.items;
      if (!Array.isArray(list) || list.length === 0) {
        return res.status(400).json({ error: 'Se requiere un arreglo de registros.' });
      }
      const saved = [];
      for (let idx = 0; idx < list.length; idx++) {
        const item = list[idx];
        const id = item.id ? String(item.id) : `${idPrefix}-${Date.now()}-${idx}`;
        const fields = pickData(item);
        const rec = await model.upsert({
          where: { id },
          update: fields,
          create: { id, ...withDefaults(fields) },
        });
        saved.push(rec);
      }
      res.status(201).json({ count: saved.length, items: saved });
    } catch (err) {
      next(err);
    }
  });

  // POST /replace-all (útil para reset de catálogos como zonas de movilización)
  router.post('/replace-all', async (req, res, next) => {
    try {
      const list = Array.isArray(req.body) ? req.body : req.body?.[bulkKey] || req.body?.items || [];
      await model.deleteMany({});
      const saved = [];
      for (let idx = 0; idx < list.length; idx++) {
        const item = list[idx];
        const id = item.id ? String(item.id) : `${idPrefix}-${Date.now()}-${idx}`;
        const fields = pickData(item);
        const rec = await model.create({
          data: { id, ...withDefaults(fields) },
        });
        saved.push(rec);
      }
      res.json({ count: saved.length, items: saved });
    } catch (err) {
      next(err);
    }
  });

  // PUT /:id
  router.put('/:id', async (req, res, next) => {
    try {
      const { id } = req.params;
      const fields = pickData(req.body);
      const existing = await model.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ error: 'Registro no encontrado', id });
      }
      const updated = await model.update({
        where: { id },
        data: fields,
      });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  });

  // DELETE /:id
  router.delete('/:id', async (req, res, next) => {
    try {
      const result = await model.deleteMany({ where: { id: req.params.id } });
      res.json({ deleted: result.count > 0, id: req.params.id });
    } catch (err) {
      next(err);
    }
  });

  // POST /bulk-delete
  router.post('/bulk-delete', async (req, res, next) => {
    try {
      const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(String) : [];
      if (ids.length === 0) {
        return res.status(400).json({ error: 'Se requiere un arreglo de IDs.' });
      }
      const result = await model.deleteMany({ where: { id: { in: ids } } });
      res.json({ deletedCount: result.count });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
