import { Router } from 'express';
import { upload } from '../config/upload.js';

const router = Router();

// POST /api/uploads
router.post('/', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No se recibió ningún archivo en el campo "file".' });
  }

  const sizeKb = `${Math.max(1, Math.round(req.file.size / 1024))} KB`;

  res.status(201).json({
    fileName: req.file.originalname,
    storedName: req.file.filename,
    filePath: `/uploads/${req.file.filename}`,
    fileSize: sizeKb,
    fileType: req.file.mimetype,
    uploadDate: new Date().toISOString(),
  });
});

export default router;
