import { describe, expect, it } from 'vitest';
import { effectiveRole } from '../roles';

describe('effectiveRole', () => {
  it('falls back to customer for a missing user or role', () => {
    expect(effectiveRole(null)).toBe('customer');
    expect(effectiveRole(undefined)).toBe('customer');
    expect(effectiveRole({})).toBe('customer');
  });

  it('returns the stored role for regular users', () => {
    expect(effectiveRole({ user_type: 'student' })).toBe('student');
    expect(effectiveRole({ user_type: 'customer' })).toBe('customer');
  });

  it('treats staff and superusers as admins regardless of user_type', () => {
    expect(effectiveRole({ user_type: 'student', is_staff: true })).toBe('admin');
    expect(effectiveRole({ user_type: 'customer', is_superuser: true })).toBe('admin');
    expect(effectiveRole({ user_type: 'admin' })).toBe('admin');
  });

  it('discards unknown role strings', () => {
    // @ts-expect-error -- the API may return a role outside the known enum
    expect(effectiveRole({ user_type: 'superuser' })).toBe('customer');
  });
});
