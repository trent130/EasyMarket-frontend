'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/common';
import { effectiveRole } from '@/utils/roles';
import {
  LayoutDashboard, Package, ShoppingCart, MessageSquare,
  Users, Settings, BookOpen, TrendingUp, Calendar, LogOut,
  type LucideIcon,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface DashboardLink {
  href: string;
  label: string;
  icon: LucideIcon;
  roles?: UserRole[];
}

// Role map for the dashboard navigation: a link without `roles` is shown to
// every signed-in user, otherwise only to the listed roles.
export const dashboardLinks: DashboardLink[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/my-product', label: 'My Products', icon: Package, roles: ['student'] },
  { href: '/dashboard/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/dashboard/textbooks', label: 'Textbooks', icon: BookOpen },
  { href: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
  { href: '/dashboard/analytics', label: 'Analytics', icon: TrendingUp, roles: ['admin'] },
  { href: '/dashboard/calendar', label: 'Calendar', icon: Calendar },
  { href: '/dashboard/users', label: 'Users', icon: Users, roles: ['admin'] },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const router = useRouter();
  const role = effectiveRole(user);

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const initials = user?.first_name
    ? user.first_name[0] + (user.last_name?.[0] ?? '')
    : (user?.username?.[0] ?? 'U');

  return (
    <aside className="hidden md:flex flex-col w-60 shrink-0 h-dvh sticky top-0 bg-background border-r border-border overflow-y-auto">
      {/* Brand */}
      <div className="flex items-center gap-2.5 h-16 px-4 border-b border-border shrink-0">
        <Link href="/" className="flex items-center gap-2 group">
          <span
            className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs shrink-0 font-display"
          >
            EM
          </span>
          <span
            className="font-bold text-foreground text-base tracking-tight font-display"
          >
            EasyMarket
          </span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {dashboardLinks.map(({ href, label, icon: Icon, roles }) => {
          if (roles && !roles.includes(role)) return null;
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-fast ease-standard active:opacity-70 ${
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-border shrink-0 space-y-1">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg">
          <div className="w-8 h-8 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xs font-bold shrink-0 uppercase">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{user?.first_name || user?.username}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Sign out"
          className="flex min-h-11 items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors duration-fast ease-standard active:opacity-70"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
