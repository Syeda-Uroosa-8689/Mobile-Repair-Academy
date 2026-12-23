import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

export const uploadsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../uploads');

export async function removeUpload(relativePath) {
  if (!relativePath || !relativePath.startsWith('/uploads/')) return;
  const filePath = path.resolve(uploadsDir, path.basename(relativePath));
  try { await fs.unlink(filePath); } catch (error) { if (error.code !== 'ENOENT') throw error; }
}
