import type { Uuid } from '~pipra/types/branded';
import crypto from 'node:crypto';

export function generateUUIDFromString(input: string | string[]): Uuid {
  const inputStr = Array.isArray(input) ? input.join('|') : input;
  const hash = crypto.createHash('sha256').update(inputStr).digest('hex');

  // UUID version 4 consists of 32 hexadecimal digits in the form:
  // 8-4-4-4-12 (total 36 characters including hyphens)
  const uuid = [
    hash.substring(0, 8), // 8 chars
    hash.substring(8, 12), // 4 chars
    `4${hash.substring(12, 15)}`, // 4 chars with version 4
    `8${hash.substring(15, 18)}`, // 4 chars with variant 8
    hash.substring(18, 30), // 12 chars
  ].join('-');

  return uuid as Uuid;
}
