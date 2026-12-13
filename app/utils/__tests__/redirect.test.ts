import { describe, expect, it } from 'vitest';
import { DEFAULT_NEXT_PATH, getSafeNextPath } from '../redirect';

const ORIGIN = 'https://easymarket.example';

describe('getSafeNextPath', () => {
  it('falls back to the default path when next is missing', () => {
    expect(getSafeNextPath(null, ORIGIN)).toBe(DEFAULT_NEXT_PATH);
    expect(getSafeNextPath(undefined, ORIGIN)).toBe(DEFAULT_NEXT_PATH);
    expect(getSafeNextPath('', ORIGIN)).toBe(DEFAULT_NEXT_PATH);
  });

  it('keeps same-origin paths including query and hash', () => {
    expect(getSafeNextPath('/orders', ORIGIN)).toBe('/orders');
    expect(getSafeNextPath('/orders/42?tab=items#top', ORIGIN)).toBe(
      '/orders/42?tab=items#top'
    );
  });

  it('normalizes a relative path against the origin', () => {
    expect(getSafeNextPath('orders', ORIGIN)).toBe('/orders');
  });

  it('keeps the path of an absolute same-origin URL', () => {
    expect(getSafeNextPath(`${ORIGIN}/wishlist?page=2`, ORIGIN)).toBe('/wishlist?page=2');
  });

  it('rejects absolute URLs pointing at another origin', () => {
    expect(getSafeNextPath('https://evil.example/phish', ORIGIN)).toBe(DEFAULT_NEXT_PATH);
    expect(getSafeNextPath('http://easymarket.example/orders', ORIGIN)).toBe(
      DEFAULT_NEXT_PATH
    );
  });

  it('rejects protocol-relative URLs', () => {
    expect(getSafeNextPath('//evil.example', ORIGIN)).toBe(DEFAULT_NEXT_PATH);
    expect(getSafeNextPath('//evil.example/orders', ORIGIN)).toBe(DEFAULT_NEXT_PATH);
  });

  it('rejects backslash tricks browsers normalize into slashes', () => {
    expect(getSafeNextPath('/\\evil.example', ORIGIN)).toBe(DEFAULT_NEXT_PATH);
    expect(getSafeNextPath('/%5Cevil.example', ORIGIN)).toBe(DEFAULT_NEXT_PATH);
  });

  it('rejects encoded protocol-relative paths', () => {
    expect(getSafeNextPath('/%2F%2Fevil.example', ORIGIN)).toBe(DEFAULT_NEXT_PATH);
  });

  it('rejects non-http schemes', () => {
    expect(getSafeNextPath('javascript:alert(1)', ORIGIN)).toBe(DEFAULT_NEXT_PATH);
  });

  it('falls back when the value cannot be parsed or decoded', () => {
    expect(getSafeNextPath('/%zz', ORIGIN)).toBe(DEFAULT_NEXT_PATH);
  });
});
