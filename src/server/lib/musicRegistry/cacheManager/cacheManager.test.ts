import type { ProviderId } from '~pipra/types/branded';
import { Buffer } from 'node:buffer';
import path from 'node:path';
import { Readable } from 'node:stream';
import { faker } from '@faker-js/faker';
import { vol } from 'memfs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalMusicProvider } from '~pipra/server/lib/musicProvider/localMusicProvider';
import { writeGenericCache, writeMusicCache } from '~pipra/server/lib/musicRegistry/cacheManager/cacheManager.service';
import prisma from '~pipra/server/lib/prisma';
import { ENV } from '~pipra/server/utils/env';

vi.mock('~pipra/server/lib/prisma', () => ({
  default: {
    musicCache: {
      upsert: vi.fn(),
    },
  },
}));
vi.mock('node:fs');
vi.mock('node:fs/promises');
vi.mock('~pipra/server/utils/env', () => ({
  ENV: {
    CACHE_DIR: '/cache',
  },
}));

describe('cacheManager', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vol.reset();
    vol.mkdirSync(ENV.CACHE_DIR, { recursive: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('writeCache', () => {
    it('should write buffer to file correctly', async () => {
      const testBuffer = Buffer.from('test content');
      const mockPath = path.join(ENV.CACHE_DIR, 'test.jpg');

      vi.spyOn(crypto, 'randomUUID').mockReturnValue('test');

      const result = await writeGenericCache(testBuffer, '.jpg');

      expect(result).toBe(mockPath);
      expect(vol.readFileSync(mockPath)).toEqual(testBuffer);
    });

    it('should write stream to file correctly', async () => {
      const testStream = Readable.from(['test content']);
      const mockPath = path.join(ENV.CACHE_DIR, 'test.png');

      vi.spyOn(crypto, 'randomUUID').mockReturnValue('test');

      const result = await writeGenericCache(testStream, 'image/png');

      expect(result).toBe(mockPath);
      expect(vol.readFileSync(mockPath)).toEqual(Buffer.from('test content'));
    });
  });

  describe('writeMusicCache', () => {
    it('should handle LocalMusicProvider correctly', async () => {
      const mockProvider = new LocalMusicProvider(faker.string.uuid() as ProviderId, { root: '/music' });
      const mockToken = 'test-token' as any;
      const mockPath = '/music/test-token.mp3';

      vi.spyOn(mockProvider, 'getAbsolutePath').mockReturnValue(mockPath);
      vi.spyOn(prisma.musicCache, 'upsert').mockResolvedValue({ path: mockPath } as any);

      const result = await writeMusicCache(mockProvider, mockToken);

      expect(result.path).toBe(mockPath);
      expect(prisma.musicCache.upsert).toHaveBeenCalledWith({
        where: {
          provider_token: {
            providerId: mockProvider.id,
            providerToken: mockToken,
          },
        },
        update: { path: mockPath },
        create: {
          providerId: mockProvider.id,
          providerToken: mockToken,
          path: mockPath,
        },
      });
    });

    it('should handle other providers correctly', async () => {
      const mockProvider = {
        id: 'test-provider',
        open: vi.fn(),
      } as any;
      const mockToken = 'test-token' as any;
      const mockStream = Readable.from(['test content']);
      const mockPath = path.join(ENV.CACHE_DIR, 'test.mp3');

      vi.spyOn(crypto, 'randomUUID').mockReturnValue('test');
      mockProvider.open.mockResolvedValue({ stream: mockStream, fileExt: '.mp3' });
      vi.spyOn(prisma.musicCache, 'upsert').mockResolvedValue({ path: mockPath } as any);

      const result = await writeMusicCache(mockProvider, mockToken);

      expect(mockProvider.open).toHaveBeenCalledWith(mockToken);
      expect(result.path).toBe(mockPath);
      expect(vol.readFileSync(mockPath)).toEqual(Buffer.from('test content'));
      expect(prisma.musicCache.upsert).toHaveBeenCalledWith({
        where: {
          provider_token: {
            providerId: mockProvider.id,
            providerToken: mockToken,
          },
        },
        update: { path: mockPath },
        create: {
          providerId: mockProvider.id,
          providerToken: mockToken,
          path: mockPath,
        },
      });
    });
  });
});
