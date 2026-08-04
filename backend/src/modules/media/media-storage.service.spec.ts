import {
  detectImageFormat,
  detectVideoFormat,
  mediaTypeFromUploadPath,
} from './media-storage.service';

/** Minimal valid ISO BMFF ftyp box (size + ftyp + major brand + minor version). */
function minimalFtyp(majorBrand: string, boxSize = 16): Buffer {
  const buf = Buffer.alloc(Math.max(boxSize, 16));
  buf.writeUInt32BE(boxSize, 0);
  buf.write('ftyp', 4, 'ascii');
  buf.write(majorBrand.padEnd(4, ' ').slice(0, 4), 8, 'ascii');
  buf.writeUInt32BE(0, 12);
  return buf;
}

describe('media format detection', () => {
  it('detects JPEG magic bytes', () => {
    expect(detectImageFormat(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))).toBe('jpeg');
  });

  it('detects MP4 ftyp box with allowlisted major brand', () => {
    expect(detectVideoFormat(minimalFtyp('isom'))).toBe('mp4');
    expect(detectVideoFormat(minimalFtyp('mp42'))).toBe('mp4');
  });

  it('detects QuickTime brand as mov', () => {
    expect(detectVideoFormat(minimalFtyp('qt  '))).toBe('mov');
  });

  it('rejects truncated or incomplete ftyp boxes', () => {
    expect(detectVideoFormat(Buffer.alloc(8))).toBeNull();
    const truncated = minimalFtyp('isom');
    truncated.writeUInt32BE(32, 0); // claims larger than buffer
    expect(detectVideoFormat(truncated)).toBeNull();
  });

  it('rejects unknown major brands', () => {
    expect(detectVideoFormat(minimalFtyp('jpeg'))).toBeNull();
  });

  it('maps path extensions to media types', () => {
    expect(mediaTypeFromUploadPath('uploads/a.mp4')).toBe('VIDEO');
    expect(mediaTypeFromUploadPath('uploads/a.MOV')).toBe('VIDEO');
    expect(mediaTypeFromUploadPath('uploads/a.jpg')).toBe('PHOTO');
  });
});
