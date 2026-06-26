'use client';

import { usePathname } from 'next/navigation';
import { Bell, Search, Menu } from 'lucide-react';
import Link from 'next/link';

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

export function DashboardHeader() {
  const pathname = usePathname();
  const title = pageTitles[pathname] ?? 'Dashboard';

  return (
    <header className="sticky top-0 z-40 h-16 flex items-center gap-4 px-6 bg-background/95 backdrop-blur border-b border-border shrink-0">
      {/* Page title */}
      <h1
        className="text-lg font-semibold text-foreground tracking-tight"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {title}
      </h1>

      <div className="flex-1" />

      {/* Search */}
      <Link
        href="/search"
        className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground bg-muted/50 hover:bg-muted rounded-lg border border-border transition-colors w-44"
      >
        <Search className="h-3.5 w-3.5 shrink-0" />
        <span>Search…</span>
      </Link>

      {/* Notifications */}
      <button className="relative p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors">
        <Bell className="h-5 w-5" />
        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-primary rounded-full" />
      </button>
    </header>
  );
}
