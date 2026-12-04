import { Router } from 'express';
import { prisma } from '../config/prisma.js';

const router = Router();

const pickClientData = (body = {}) => {
  const data = {};
  const fields = [
    'nombreEmpresa',
    'ruc',
    'dv',
    'contactoNombre',
    'responsableProyecto',
    'cargo',
    'telefono',
    'celular',
    'email',
    'direccion',
    'tipoCliente',
    'categoria',
    'fechaRegistro',
    'notas',
  ];

  for (const field of fields) {
    if (body[field] !== undefined) {
      data[field] = body[field] === null ? null : String(body[field]);
    }
  }
  return data;
};

// GET /api/clients
router.get('/', async (_req, res, next) => {
  try {
    const clients = await prisma.client.findMany({
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    });
    res.json(clients);
  } catch (err) {
    next(err);
  }
});

// GET /api/clients/:id
router.get('/:id', async (req, res, next) => {
  try {
    const client = await prisma.client.findUnique({
      where: { id: req.params.id },
    });
    if (!client) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    res.json(client);
  } catch (err) {
    next(err);
  }
});

// POST /api/clients
router.post('/', async (req, res, next) => {
  try {
    const id = req.body.id ? String(req.body.id) : `CLI-${Date.now()}`;
    const fields = pickClientData(req.body);
    if (!fields.nombreEmpresa) {
      fields.nombreEmpresa = 'Cliente Sin Nombre';
    }

    const client = await prisma.client.upsert({
      where: { id },
      update: fields,
      create: {
        id,
        ...fields,
      },
    });
    res.status(201).json(client);
  } catch (err) {
    next(err);
  }
});

// POST /api/clients/bulk
router.post('/bulk', async (req, res, next) => {
  try {
    const items = Array.isArray(req.body) ? req.body : req.body?.clients;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Se requiere un arreglo de clientes.' });
    }

    const saved = await prisma.$transaction(
      items.map((item, idx) => {
        const id = item.id ? String(item.id) : `CLI-${Date.now()}-${idx}`;
        const fields = pickClientData(item);
        if (!fields.nombreEmpresa) {
          fields.nombreEmpresa = 'Cliente Sin Nombre';
        }
        return prisma.client.upsert({
          where: { id },
          update: fields,
          create: { id, ...fields },
        });
      })
    );

    res.status(201).json({ count: saved.length, clients: saved });
  } catch (err) {
    next(err);
  }
});

// PUT /api/clients/:id
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const fields = pickClientData(req.body);

    const existing = await prisma.client.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Cliente no encontrado', id });
    }

    const updated = await prisma.client.update({
      where: { id },
      data: fields,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/clients/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await prisma.client.deleteMany({
      where: { id: req.params.id },
    });
    res.json({ deleted: result.count > 0, id: req.params.id });
  } catch (err) {
    next(err);
  }
});

// POST /api/clients/bulk-delete
router.post('/bulk-delete', async (req, res, next) => {
  try {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(String) : [];
    if (ids.length === 0) {
      return res.status(400).json({ error: 'Se requiere un arreglo de IDs.' });
    }
    const result = await prisma.client.deleteMany({
      where: { id: { in: ids } },
    });
    res.json({ deletedCount: result.count });
  } catch (err) {
    next(err);
  }
});

export default router;
