import {
  detectImageFormat,
  detectVideoFormat,
  mediaTypeFromUploadPath,
} from './media-storage.service';

describe('media format detection', () => {
  it('detects JPEG magic bytes', () => {
    expect(detectImageFormat(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))).toBe('jpeg');
  });

  it('detects MP4 ftyp box', () => {
    const buf = Buffer.alloc(12);
    buf.write('ftyp', 4, 'ascii');
    buf.write('isom', 8, 'ascii');
    expect(detectVideoFormat(buf)).toBe('mp4');
  });

  it('detects QuickTime brand as mov', () => {
    const buf = Buffer.alloc(12);
    buf.write('ftyp', 4, 'ascii');
    buf.write('qt  ', 8, 'ascii');
    expect(detectVideoFormat(buf)).toBe('mov');
  });

  it('maps path extensions to media types', () => {
    expect(mediaTypeFromUploadPath('uploads/a.mp4')).toBe('VIDEO');
    expect(mediaTypeFromUploadPath('uploads/a.MOV')).toBe('VIDEO');
    expect(mediaTypeFromUploadPath('uploads/a.jpg')).toBe('PHOTO');
  });
});
