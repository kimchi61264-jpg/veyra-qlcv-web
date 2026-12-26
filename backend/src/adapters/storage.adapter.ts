import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { env } from '../config/env';

export interface StoredFileResult {
  url: string;
  fileName: string;
  mimeType: string;
  size: number;
  storageProvider: 'LOCAL' | 'CLOUDINARY';
}

export const LOCAL_UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

function ensureLocalUploadsDir(): void {
  if (!fs.existsSync(LOCAL_UPLOADS_DIR)) {
    fs.mkdirSync(LOCAL_UPLOADS_DIR, { recursive: true });
  }
}

function sanitizeFileName(originalName: string): string {
  const base = path.basename(originalName).replace(/[^a-zA-Z0-9._-]/g, '_');
  return `${Date.now()}_${crypto.randomBytes(4).toString('hex')}_${base}`;
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
  );
}

export async function saveUploadedFile(
  file: Express.Multer.File
): Promise<StoredFileResult> {
  if (isCloudinaryConfigured()) {
    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const folder = 'qlcv_uploads';
      const sigPayload = `folder=${folder}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`;
      const signature = crypto.createHash('sha1').update(sigPayload).digest('hex');

      const form = new FormData();
      const blob = new Blob([new Uint8Array(file.buffer)], { type: file.mimetype });
      form.append('file', blob, file.originalname);
      form.append('api_key', env.CLOUDINARY_API_KEY);
      form.append('timestamp', String(timestamp));
      form.append('folder', folder);
      form.append('signature', signature);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/auto/upload`,
        { method: 'POST', body: form }
      );
      if (res.ok) {
        const json = (await res.json()) as { secure_url?: string };
        if (json.secure_url) {
          return {
            url: json.secure_url,
            fileName: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
            storageProvider: 'CLOUDINARY'
          };
        }
      }
    } catch (err) {
      console.warn('⚠️ Cloudinary upload failed, falling back to local disk:', err);
    }
  }

  ensureLocalUploadsDir();
  const safeName = sanitizeFileName(file.originalname);
  const fullPath = path.join(LOCAL_UPLOADS_DIR, safeName);
  fs.writeFileSync(fullPath, file.buffer);

  return {
    url: `/uploads/${safeName}`,
    fileName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    storageProvider: 'LOCAL'
  };
}
