import { BadRequestException, Injectable } from '@nestjs/common';
import { existsSync, mkdirSync } from 'fs';
import { join, resolve, sep, basename } from 'path';
import { randomUUID } from 'crypto';
import { writeFile } from 'fs/promises';

export interface UploadedMedia {
  id: string;
  path: string;
  url: string;
}

export interface UploadedFileLike {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
  size: number;
}

export type DetectedImageFormat = 'jpeg' | 'png' | 'webp';

const UUID_FILE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpe?g|png|webp)$/i;

/**
 * Detect image type from magic bytes.
 * WebP requires RIFF at 0..3 and WEBP at 8..11 (RIFF alone matches WAV/AVI).
 */
export function detectImageFormat(buffer: Buffer): DetectedImageFormat | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpeg';
  }
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

function extensionFor(format: DetectedImageFormat): string {
  switch (format) {
    case 'jpeg':
      return '.jpg';
    case 'png':
      return '.png';
    case 'webp':
      return '.webp';
    default: {
      const _exhaustive: never = format;
      return _exhaustive;
    }
  }
}

@Injectable()
export class MediaStorageService {
  readonly uploadsRoot: string;

  constructor() {
    // Nest must be started with backend/ as cwd (same as today for /uploads static).
    this.uploadsRoot = resolve(process.cwd(), 'uploads');
    if (!existsSync(this.uploadsRoot)) {
      mkdirSync(this.uploadsRoot, { recursive: true });
    }
  }

  async savePhoto(file: UploadedFileLike): Promise<UploadedMedia> {
    const format = detectImageFormat(file.buffer);
    if (!format) {
      throw new BadRequestException('File content is not a supported image (JPEG, PNG, or WebP)');
    }
    const id = randomUUID();
    const ext = extensionFor(format);
    const filename = `${id}${ext}`;
    const absolutePath = join(this.uploadsRoot, filename);
    await writeFile(absolutePath, file.buffer);
    const relativePath = `uploads/${filename}`;
    return {
      id,
      path: relativePath,
      url: `/${relativePath}`,
    };
  }

  /**
   * Ensure a client-supplied media path points at an existing file under uploadsRoot.
   * Returns the normalized relative path `uploads/<uuid>.ext`.
   */
  assertSafeExistingUploadPath(candidate: string): string {
    const normalized = candidate.replace(/\\/g, '/').replace(/^\/+/, '');
    const name = basename(normalized);
    if (!UUID_FILE.test(name)) {
      throw new Error(`Invalid media path: ${candidate}`);
    }
    if (!normalized.startsWith('uploads/') || normalized.split('/').length !== 2) {
      throw new Error(`Invalid media path: ${candidate}`);
    }

    const resolved = resolve(process.cwd(), normalized);
    const rootWithSep = this.uploadsRoot.endsWith(sep)
      ? this.uploadsRoot
      : `${this.uploadsRoot}${sep}`;
    if (resolved !== this.uploadsRoot && !resolved.startsWith(rootWithSep)) {
      throw new Error(`Invalid media path: ${candidate}`);
    }
    if (!existsSync(resolved)) {
      throw new Error(`Media file not found: ${candidate}`);
    }
    return `uploads/${name}`;
  }

  resolveAbsolutePath(relativePath: string): string {
    return resolve(process.cwd(), relativePath);
  }
}
