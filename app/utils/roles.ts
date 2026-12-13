import { User } from '@/types/api';
import { UserRole } from '@/types/common';

type RoleUser = Partial<Pick<User, 'user_type' | 'is_staff' | 'is_superuser'>>;

/**
 * Resolve the role that should drive the UI.
 *
 * Staff/superuser accounts always act as admins even if `user_type` is stale
 * (e.g. a superuser created before roles were assigned), and an unknown or
 * missing role falls back to the least-privileged one.
 */
export function effectiveRole(user: RoleUser | null | undefined): UserRole {
  if (!user) return 'customer';
  if (user.is_staff || user.is_superuser || user.user_type === 'admin') {
    return 'admin';
  }
  return user.user_type ?? 'customer';
}
