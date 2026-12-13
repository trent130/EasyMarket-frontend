/**
 * Tests for array utility functions
 */

import { describe, expect, it } from 'vitest';
import { ensureArray, extractArrayFromResponse, safeMap, safeFilter, isNonEmptyArray, safeLength } from '../arrayUtils';

describe('arrayUtils', () => {
  describe('ensureArray', () => {
    it('should return empty array for null/undefined', () => {
      expect(ensureArray(null)).toEqual([]);
      expect(ensureArray(undefined)).toEqual([]);
    });

    it('should return the same array if input is already an array', () => {
      const input = [1, 2, 3];
      expect(ensureArray(input)).toBe(input);
    });

    it('should wrap non-array values in an array', () => {
      expect(ensureArray('test')).toEqual(['test']);
      expect(ensureArray(42)).toEqual([42]);
      expect(ensureArray({ id: 1 })).toEqual([{ id: 1 }]);
    });
  });

  describe('extractArrayFromResponse', () => {
    it('should extract from response.data.results', () => {
      const response = { data: { results: [1, 2, 3] } };
      expect(extractArrayFromResponse(response)).toEqual([1, 2, 3]);
    });

    it('should extract from response.data.items', () => {
      const response = { data: { items: ['a', 'b', 'c'] } };
      expect(extractArrayFromResponse(response)).toEqual(['a', 'b', 'c']);
    });

    it('should extract from response.data if it is an array', () => {
      const response = { data: [1, 2, 3] };
      expect(extractArrayFromResponse(response)).toEqual([1, 2, 3]);
    });

    it('should return fallback for invalid responses', () => {
      expect(extractArrayFromResponse(null)).toEqual([]);
      expect(extractArrayFromResponse({})).toEqual([]);
      expect(extractArrayFromResponse({ data: 'not an array' })).toEqual([]);
    });

    it('should use custom fallback', () => {
      const fallback = ['default'];
      expect(extractArrayFromResponse(null, fallback)).toEqual(fallback);
    });
  });

  describe('safeMap', () => {
    it('should map over arrays normally', () => {
      const result = safeMap([1, 2, 3], x => x * 2);
      expect(result).toEqual([2, 4, 6]);
    });

    it('should handle non-arrays by converting them first', () => {
      const result = safeMap('test', x => x.toUpperCase());
      expect(result).toEqual(['TEST']);
    });

    it('should handle null/undefined', () => {
      const result = safeMap(null, x => x);
      expect(result).toEqual([]);
    });
  });

  describe('safeFilter', () => {
    it('should filter arrays normally', () => {
      const result = safeFilter([1, 2, 3, 4], x => x % 2 === 0);
      expect(result).toEqual([2, 4]);
    });

    it('should handle non-arrays', () => {
      const result = safeFilter(42, x => x > 40);
      expect(result).toEqual([42]);
    });

    it('should handle null/undefined', () => {
      const result = safeFilter(null, x => true);
      expect(result).toEqual([]);
    });
  });

  describe('isNonEmptyArray', () => {
    it('should return true for non-empty arrays', () => {
      expect(isNonEmptyArray([1, 2, 3])).toBe(true);
      expect(isNonEmptyArray(['a'])).toBe(true);
    });

    it('should return false for empty arrays', () => {
      expect(isNonEmptyArray([])).toBe(false);
    });

    it('should return false for non-arrays', () => {
      expect(isNonEmptyArray(null)).toBe(false);
      expect(isNonEmptyArray(undefined)).toBe(false);
      expect(isNonEmptyArray('string')).toBe(false);
      expect(isNonEmptyArray(42)).toBe(false);
      expect(isNonEmptyArray({})).toBe(false);
    });
  });

  describe('safeLength', () => {
    it('should return length for arrays', () => {
      expect(safeLength([1, 2, 3])).toBe(3);
      expect(safeLength([])).toBe(0);
    });

    it('should return 1 for non-null values', () => {
      expect(safeLength('test')).toBe(1);
      expect(safeLength(42)).toBe(1);
      expect(safeLength({})).toBe(1);
    });

    it('should return 0 for null/undefined', () => {
      expect(safeLength(null)).toBe(0);
      expect(safeLength(undefined)).toBe(0);
    });
  });
});
