import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';

/**
 * Calculates the SHA256 hash of a file
 * @param filePath - Path to the file
 * @returns Promise that resolves to the SHA256 hash as a hex string
 */
export async function calculateFileHash(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = createHash('sha256');
    const stream = createReadStream(filePath);

    stream.on('error', error => reject(error));

    stream.on('data', chunk => hash.update(chunk));

    stream.on('end', () => resolve(hash.digest('hex')));
  });
}
