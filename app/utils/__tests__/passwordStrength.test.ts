import { describe, expect, it } from 'vitest';
import { checkPasswordStrength, isPasswordStrong } from '../passwordStrength';

const STRONG_PASSWORD = 'x7$Qm2!vL9#pR4@tW8&zK1';

describe('checkPasswordStrength', () => {
  it('returns a zxcvbn score between 0 and 4 plus feedback', () => {
    const result = checkPasswordStrength('password');
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(4);
    expect(result.feedback).toBeDefined();
  });

  it('scores a long random password as strong', () => {
    expect(checkPasswordStrength(STRONG_PASSWORD).score).toBe(4);
  });

  it('scores a common password as weak', () => {
    expect(checkPasswordStrength('123456').score).toBeLessThan(2);
  });
});

describe('isPasswordStrong', () => {
  it('accepts a strong password', () => {
    expect(isPasswordStrong(STRONG_PASSWORD)).toBe(true);
  });

  it('rejects a weak password', () => {
    expect(isPasswordStrong('password')).toBe(false);
  });
});
