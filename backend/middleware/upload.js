import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { uploadsDir } from '../utils/files.js';
import { ApiError } from '../utils/ApiError.js';

fs.mkdirSync(uploadsDir, { recursive: true });

const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const allowedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = allowedExtensions.has(ext) ? ext : '.jpg';
    cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${safeExt}`);
  }
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!allowedMimeTypes.has(file.mimetype) || !allowedExtensions.has(ext)) {
    return cb(new ApiError(400, 'Only JPG, PNG, and WEBP images are allowed.'));
  }
  cb(null, true);
}

const baseOptions = { storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024, files: 1 } };

export const uploadSingle = (field) => multer(baseOptions).single(field);
export const uploadMultiple = (field, maxCount = 8) => multer({ ...baseOptions, limits: { ...baseOptions.limits, files: maxCount } }).array(field, maxCount);
export { uploadsDir };
