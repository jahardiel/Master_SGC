import fs from 'node:fs';
import path from 'node:path';
import { UPLOADS_DIR } from '../config/upload.js';

const MIME_TO_EXT = {
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
  'application/vnd.ms-excel': '.xls',
  'text/csv': '.csv',
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
};

export function persistDataUrlToUploads(fileData, originalFileName = '', prefix = 'doc') {
  if (!fileData || typeof fileData !== 'string') return null;

  // Si ya es una URL o ruta a /uploads/, extraer la ruta relativa sin reescribir en disco
  const uploadsIdx = fileData.indexOf('/uploads/');
  if (uploadsIdx !== -1 && !fileData.startsWith('data:')) {
    return {
      filePath: fileData.slice(uploadsIdx),
    };
  }

  // Si es data URL base64 -> guardar archivo físico en backend/uploads/
  const match = fileData.match(/^data:([^;]+);base64,(.+)$/s);
  if (!match) return null;

  const mimeType = match[1];
  const base64Body = match[2];
  const buffer = Buffer.from(base64Body, 'base64');

  const rawExt = path.extname(originalFileName || '').toLowerCase();
  const ext = rawExt || MIME_TO_EXT[mimeType] || '.bin';
  const safeBase = path
    .basename(originalFileName || prefix, rawExt)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 60);

  const storedName = `${safeBase || prefix}-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
  const fullPath = path.join(UPLOADS_DIR, storedName);

  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  fs.writeFileSync(fullPath, buffer);

  const sizeKb = `${Math.max(1, Math.round(buffer.length / 1024))} KB`;

  return {
    filePath: `/uploads/${storedName}`,
    fileName: originalFileName || storedName,
    fileSize: sizeKb,
    fileType: mimeType,
  };
}

export function resolvePublicFileUrl(req, filePath) {
  if (!filePath) return '';
  if (filePath.startsWith('http://') || filePath.startsWith('https://') || filePath.startsWith('data:')) {
    return filePath;
  }
  const protocol = req.protocol || 'http';
  const host = req.get('host') || `localhost:${process.env.PORT || 3001}`;
  const normalizedPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
  return `${protocol}://${host}${normalizedPath}`;
}
