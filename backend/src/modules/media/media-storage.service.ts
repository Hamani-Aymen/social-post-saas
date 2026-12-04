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
export type DetectedVideoFormat = 'mp4' | 'mov';

export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const VIDEO_MAX_BYTES = 25 * 1024 * 1024;

/** ISO BMFF major brands treated as MP4 (4-byte ASCII). */
const MP4_MAJOR_BRANDS = new Set(['isom', 'iso2', 'mp41', 'mp42', 'avc1', 'M4V ', 'dash', 'MSNV']);

const UUID_FILE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpe?g|png|webp|mp4|mov)$/i;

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

/**
 * Detect MP4/MOV (ISO BMFF) via a complete `ftyp` box at offset 0.
 * Requires size (≥16, ≤ buffer length), type `ftyp`, and a known brand in
 * major **or** any compatible_brand entry. Brand `qt  ` → mov.
 */
export function detectVideoFormat(buffer: Buffer): DetectedVideoFormat | null {
  if (buffer.length < 16) {
    return null;
  }
  const boxSize = buffer.readUInt32BE(0);
  if (boxSize < 16 || boxSize > buffer.length) {
    return null;
  }
  if (buffer.subarray(4, 8).toString('ascii') !== 'ftyp') {
    return null;
  }
  const majorBrand = buffer.subarray(8, 12).toString('ascii');
  if (majorBrand === 'qt  ') {
    return 'mov';
  }

  const brands: string[] = [majorBrand];
  for (let offset = 16; offset + 4 <= boxSize; offset += 4) {
    brands.push(buffer.subarray(offset, offset + 4).toString('ascii'));
  }
  if (brands.some((brand) => MP4_MAJOR_BRANDS.has(brand))) {
    return 'mp4';
  }
  return null;
}

export function mediaTypeFromUploadPath(path: string): 'PHOTO' | 'VIDEO' {
  const lower = path.toLowerCase();
  if (lower.endsWith('.mp4') || lower.endsWith('.mov')) {
    return 'VIDEO';
  }
  return 'PHOTO';
}

function extensionForImage(format: DetectedImageFormat): string {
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

function extensionForVideo(format: DetectedVideoFormat): string {
  switch (format) {
    case 'mp4':
      return '.mp4';
    case 'mov':
      return '.mov';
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
    if (file.size > PHOTO_MAX_BYTES) {
      throw new BadRequestException(`Photo exceeds ${PHOTO_MAX_BYTES} bytes`);
    }
    const format = detectImageFormat(file.buffer);
    if (!format) {
      throw new BadRequestException('File content is not a supported image (JPEG, PNG, or WebP)');
    }
    return this.writeUpload(file.buffer, extensionForImage(format));
  }

  async saveVideo(file: UploadedFileLike): Promise<UploadedMedia> {
    if (file.size > VIDEO_MAX_BYTES) {
      throw new BadRequestException(`Video exceeds ${VIDEO_MAX_BYTES} bytes`);
    }
    const format = detectVideoFormat(file.buffer);
    if (!format) {
      throw new BadRequestException('File content is not a supported video (MP4 or MOV)');
    }
    return this.writeUpload(file.buffer, extensionForVideo(format));
  }

  /**
   * Ensure a client-supplied media path points at an existing file under uploadsRoot.
   * Returns the normalized relative path `uploads/<uuid>.ext`.
   * Does not bind the path to a user (traversal-safe only).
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

  private async writeUpload(buffer: Buffer, ext: string): Promise<UploadedMedia> {
    const id = randomUUID();
    const filename = `${id}${ext}`;
    const absolutePath = join(this.uploadsRoot, filename);
    await writeFile(absolutePath, buffer);
    const relativePath = `uploads/${filename}`;
    return {
      id,
      path: relativePath,
      url: `/${relativePath}`,
    };
  }
}
