import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
export const UPLOADS_DIR = path.join(root, 'uploads');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function sanitizeExt(originalName) {
  const ext = path.extname(originalName || '').toLowerCase();
  if (!ext) return '';
  if (!/^\.[a-z0-9]+$/i.test(ext)) return '';
  return ext.slice(0, 16);
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = sanitizeExt(file.originalname);
    const name = `${Date.now()}_${crypto.randomBytes(16).toString('hex')}${ext}`;
    cb(null, name);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
});

