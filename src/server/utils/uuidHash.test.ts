import { describe, expect, it } from 'vitest';
import { generateUUIDFromString } from './uuidHash';

describe('generateUUIDFromString', () => {
  it('should generate UUID in correct format', () => {
    const result = generateUUIDFromString('test-input');

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    expect(result).toMatch(uuidRegex);
  });

  it('should generate same UUID for same input', () => {
    const input = 'same-input';
    const result1 = generateUUIDFromString(input);
    const result2 = generateUUIDFromString(input);

    expect(result1).toBe(result2);
  });

  it('should generate different UUIDs for different inputs', () => {
    const result1 = generateUUIDFromString('input1');
    const result2 = generateUUIDFromString('input2');

    expect(result1).not.toBe(result2);
  });

  it('should handle empty string input', () => {
    const result = generateUUIDFromString('');

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    expect(result).toMatch(uuidRegex);
  });
});
