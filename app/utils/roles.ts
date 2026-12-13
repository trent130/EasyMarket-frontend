import { User } from '@/types/api';
import { UserRole } from '@/types/common';

type RoleUser = Partial<Pick<User, 'user_type' | 'is_staff' | 'is_superuser'>>;

const KNOWN_ROLES: readonly UserRole[] = ['admin', 'customer', 'student'];

/**
 * Resolve the role that should drive the UI.
 *
 * Staff/superuser accounts always act as admins even if `user_type` is stale
 * (e.g. a superuser created before roles were assigned), unknown role strings
 * are discarded, and a missing role falls back to the least-privileged one.
 */
export function effectiveRole(user: RoleUser | null | undefined): UserRole {
  if (!user) return 'customer';
  if (user.is_staff || user.is_superuser) return 'admin';

  const role = user.user_type as UserRole | undefined;
  return role && KNOWN_ROLES.includes(role) ? role : 'customer';
}
