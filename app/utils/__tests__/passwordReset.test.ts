import { describe, expect, it } from 'vitest';
import { hasPasswordResetErrors, validatePasswordResetInput } from '../passwordReset';

const valid = {
  token: 'one-time-token',
  password: 'VeryStrongPass2!',
  confirmPassword: 'VeryStrongPass2!',
};

describe('validatePasswordResetInput', () => {
  it('accepts a matching, long-enough password', () => {
    const errors = validatePasswordResetInput(valid);
    expect(errors).toEqual({});
    expect(hasPasswordResetErrors(errors)).toBe(false);
  });

  it('requires the token from the email link', () => {
    const errors = validatePasswordResetInput({ ...valid, token: '   ' });
    expect(errors.token).toBeDefined();
  });

  it('rejects an empty or short password', () => {
    expect(validatePasswordResetInput({ ...valid, password: '', confirmPassword: '' }).password).toBeDefined();
    expect(validatePasswordResetInput({ ...valid, password: 'short', confirmPassword: 'short' }).password).toBeDefined();
  });

  it('rejects a mismatched confirmation', () => {
    const errors = validatePasswordResetInput({ ...valid, confirmPassword: 'Different1!' });
    expect(errors.confirmPassword).toBe('The passwords do not match.');
    expect(hasPasswordResetErrors(errors)).toBe(true);
  });

  it('requires the confirmation field', () => {
    const errors = validatePasswordResetInput({ ...valid, confirmPassword: '' });
    expect(errors.confirmPassword).toBeDefined();
  });
});
