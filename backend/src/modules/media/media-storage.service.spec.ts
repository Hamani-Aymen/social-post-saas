import {
  detectImageFormat,
  detectVideoFormat,
  mediaTypeFromUploadPath,
} from './media-storage.service';

/** ISO BMFF ftyp box: size + ftyp + major + minor + optional compatible brands. */
function ftypBox(majorBrand: string, compatible: string[] = []): Buffer {
  const boxSize = 16 + compatible.length * 4;
  const buf = Buffer.alloc(boxSize);
  buf.writeUInt32BE(boxSize, 0);
  buf.write('ftyp', 4, 'ascii');
  buf.write(majorBrand.padEnd(4, ' ').slice(0, 4), 8, 'ascii');
  buf.writeUInt32BE(0, 12);
  compatible.forEach((brand, index) => {
    buf.write(brand.padEnd(4, ' ').slice(0, 4), 16 + index * 4, 'ascii');
  });
  return buf;
}

describe('media format detection', () => {
  it('detects JPEG magic bytes', () => {
    expect(detectImageFormat(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))).toBe('jpeg');
  });

  it('detects MP4 ftyp box with allowlisted major brand', () => {
    expect(detectVideoFormat(ftypBox('isom'))).toBe('mp4');
    expect(detectVideoFormat(ftypBox('mp42'))).toBe('mp4');
  });

  it('accepts iso6 major when isom appears in compatible brands', () => {
    expect(detectVideoFormat(ftypBox('iso6', ['isom']))).toBe('mp4');
  });

  it('rejects unknown major with no allowlisted compatible brands', () => {
    expect(detectVideoFormat(ftypBox('xxxx', ['yyyy']))).toBeNull();
  });

  it('detects QuickTime brand as mov', () => {
    expect(detectVideoFormat(ftypBox('qt  '))).toBe('mov');
  });

  it('rejects truncated or incomplete ftyp boxes', () => {
    expect(detectVideoFormat(Buffer.alloc(8))).toBeNull();
    const truncated = ftypBox('isom');
    truncated.writeUInt32BE(32, 0); // claims larger than buffer
    expect(detectVideoFormat(truncated)).toBeNull();
  });

  it('rejects unknown major brands without compatible allowlist hits', () => {
    expect(detectVideoFormat(ftypBox('jpeg'))).toBeNull();
  });

  it('maps path extensions to media types', () => {
    expect(mediaTypeFromUploadPath('uploads/a.mp4')).toBe('VIDEO');
    expect(mediaTypeFromUploadPath('uploads/a.MOV')).toBe('VIDEO');
    expect(mediaTypeFromUploadPath('uploads/a.jpg')).toBe('PHOTO');
  });
});
