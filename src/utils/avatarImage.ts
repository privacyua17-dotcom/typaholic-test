import { CUSTOM_AVATAR_REGEX } from '../data/avatars';

const TARGET_SIZE = 128;
const MAX_OUTPUT_BYTES = 24 * 1024; // 24 KB hard ceiling for localStorage & LAN sync

export interface PhotoCropOptions {
  zoom?: number; // 1.0 .. 2.2
  offsetX?: number; // -1.0 .. 1.0
  offsetY?: number; // -1.0 .. 1.0
}

const ALLOWED_FILE_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Invalid file data'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image'));
    img.src = src;
  });
}

export async function processProfilePhotoFile(
  file: File,
  opts: PhotoCropOptions = {}
): Promise<string> {
  if (!ALLOWED_FILE_TYPES.has((file.type || '').toLowerCase())) {
    throw new Error('UNSUPPORTED_IMAGE_TYPE');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('IMAGE_TOO_LARGE');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(rawDataUrl);

  const srcW = Math.max(1, img.naturalWidth || img.width);
  const srcH = Math.max(1, img.naturalHeight || img.height);
  const minSide = Math.min(srcW, srcH);

  const zoom = Math.max(1.0, Math.min(2.2, opts.zoom ?? 1.0));
  const cropSize = minSide / zoom;

  const maxShiftX = Math.max(0, (srcW - cropSize) / 2);
  const maxShiftY = Math.max(0, (srcH - cropSize) / 2);
  const offX = Math.max(-1, Math.min(1, opts.offsetX ?? 0));
  const offY = Math.max(-1, Math.min(1, opts.offsetY ?? 0));

  const sx = Math.max(0, Math.min(srcW - cropSize, (srcW - cropSize) / 2 + offX * maxShiftX));
  const sy = Math.max(0, Math.min(srcH - cropSize, (srcH - cropSize) / 2 + offY * maxShiftY));

  const canvas = document.createElement('canvas');
  canvas.width = TARGET_SIZE;
  canvas.height = TARGET_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('CANVAS_UNAVAILABLE');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#1B2030';
  ctx.fillRect(0, 0, TARGET_SIZE, TARGET_SIZE);
  ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, TARGET_SIZE, TARGET_SIZE);

  // Try WebP 0.78 first, then JPEG 0.76, then progressively lower qualities if needed to stay <= 24 KB
  const attempts: Array<[string, number]> = [
    ['image/webp', 0.78],
    ['image/jpeg', 0.76],
    ['image/webp', 0.62],
    ['image/jpeg', 0.6],
    ['image/jpeg', 0.45],
  ];

  for (const [mime, q] of attempts) {
    try {
      const out = canvas.toDataURL(mime, q);
      if (CUSTOM_AVATAR_REGEX.test(out) && out.length <= MAX_OUTPUT_BYTES) {
        return out;
      }
    } catch {
      // continue fallback
    }
  }

  throw new Error('IMAGE_COMPRESSION_LIMIT');
}
