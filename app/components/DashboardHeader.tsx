'use client';

import { usePathname } from 'next/navigation';
import { Bell, Menu, Search } from 'lucide-react';
import Link from 'next/link';

interface DashboardHeaderProps {
  onMenuOpen: () => void;
}

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/dashboard/my-product': 'My Products',
  '/dashboard/orders': 'Orders',
  '/dashboard/textbooks': 'Textbooks',
  '/dashboard/messages': 'Messages',
  '/dashboard/analytics': 'Analytics',
  '/dashboard/calendar': 'Calendar',
  '/dashboard/users': 'Users',
  '/dashboard/settings': 'Settings',
  '/dashboard/customers': 'Customers',
};

export function DashboardHeader({ onMenuOpen }: DashboardHeaderProps) {
  const pathname = usePathname();
  // Longest-prefix match so nested routes (/dashboard/orders/123) keep their
  // section title instead of falling back to "Dashboard".
  const title =
    Object.entries(pageTitles)
      .filter(([path]) => pathname === path || pathname.startsWith(`${path}/`))
      .sort(([a], [b]) => b.length - a.length)[0]?.[1] ?? 'Dashboard';

  return (
    <header className="sticky top-0 z-40 h-16 flex items-center gap-4 px-6 bg-background/95 backdrop-blur border-b border-border shrink-0">
      {/* Page title */}
      <button
        type="button"
        aria-label="Open dashboard navigation"
        onClick={onMenuOpen}
        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors duration-fast ease-standard hover:bg-muted/60 hover:text-foreground md:hidden"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>
      <h1
        className="text-2xl font-semibold text-foreground tracking-tight font-display"
      >
        {title}
      </h1>

      <div className="flex-1" />

      {/* Search */}
      <Link
        href="/search"
        className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground bg-muted/50 hover:bg-muted rounded-lg border border-border transition-colors duration-fast ease-standard w-44"
      >
        <Search className="h-3.5 w-3.5 shrink-0" />
        <span>Search…</span>
      </Link>

      {/* Notifications */}
      <Link
        href="/dashboard/settings"
        aria-label="Notification settings"
        className="relative flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground transition-colors duration-fast ease-standard hover:bg-muted/60 hover:text-foreground"
      >
        <Bell className="h-5 w-5" />
        <span aria-hidden="true" className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
      </Link>
    </header>
  );
}
