import { MediaController } from './media.controller';
import { MediaStorageService, VIDEO_MAX_BYTES } from './media-storage.service';

function minimalFtyp(majorBrand: string): Buffer {
  const buf = Buffer.alloc(16);
  buf.writeUInt32BE(16, 0);
  buf.write('ftyp', 4, 'ascii');
  buf.write(majorBrand.padEnd(4, ' ').slice(0, 4), 8, 'ascii');
  return buf;
}

describe('MediaController.upload routing', () => {
  it('routes spoofed image/jpeg + MP4 bytes to saveVideo (magic-first)', async () => {
    const saveVideo = jest.fn().mockResolvedValue({
      id: 'vid',
      path: 'uploads/v.mp4',
      url: '/uploads/v.mp4',
    });
    const savePhoto = jest.fn();
    const storage = {
      saveVideo,
      savePhoto,
    } as unknown as MediaStorageService;
    const controller = new MediaController(storage);

    const buffer = minimalFtyp('mp42');
    await controller.upload({
      originalname: 'clip.jpg',
      mimetype: 'image/jpeg',
      buffer,
      size: buffer.length,
    });

    expect(saveVideo).toHaveBeenCalled();
    expect(savePhoto).not.toHaveBeenCalled();
  });

  it('rejects oversize video after magic detection', async () => {
    const storage = {
      saveVideo: jest.fn(),
      savePhoto: jest.fn(),
    } as unknown as MediaStorageService;
    const controller = new MediaController(storage);
    const buffer = minimalFtyp('isom');

    await expect(
      controller.upload({
        originalname: 'big.mp4',
        mimetype: 'video/mp4',
        buffer,
        size: VIDEO_MAX_BYTES + 1,
      }),
    ).rejects.toThrow(/Video exceeds/);
  });
});
