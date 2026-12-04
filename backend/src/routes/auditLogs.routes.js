import { Router } from 'express';
import { prisma } from '../config/prisma.js';

const router = Router();

// GET /api/audit-logs
router.get('/', async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 500, 2000);
    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    res.json(logs);
  } catch (err) {
    next(err);
  }
});

// POST /api/audit-logs
router.post('/', async (req, res, next) => {
  try {
    const id = req.body.id
      ? String(req.body.id)
      : `LOG-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const payload = {
      timestamp: req.body.timestamp ? String(req.body.timestamp) : new Date().toLocaleString('es-PA'),
      user: req.body.user ? String(req.body.user) : 'Sistema',
      role: req.body.role ? String(req.body.role) : 'ADMIN',
      action: req.body.action ? String(req.body.action) : 'ACCION',
      details: req.body.details ? String(req.body.details) : '',
    };

    const log = await prisma.auditLog.upsert({
      where: { id },
      update: payload,
      create: { id, ...payload },
    });
    res.status(201).json(log);
  } catch (err) {
    next(err);
  }
});

export default router;
