'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { effectiveRole } from '@/utils/roles';
import { dashboardLinks } from '@/components/DashboardSidebar';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

interface DashboardMobileNavProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DashboardMobileNav({ open, onOpenChange }: DashboardMobileNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const role = effectiveRole(user);

  const handleLogout = async () => {
    await logout();
    onOpenChange(false);
    router.push('/');
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[min(18rem,85vw)] p-0">
        <div className="flex h-full flex-col bg-background">
          <SheetHeader className="border-b border-border px-6 pb-4 pt-6 text-left">
            <SheetTitle className="font-display">EasyMarket</SheetTitle>
            <SheetDescription>Dashboard navigation</SheetDescription>
          </SheetHeader>

          <nav aria-label="Dashboard navigation" className="flex-1 overflow-y-auto px-3 py-4">
            <div className="space-y-1">
              {dashboardLinks.map(({ href, label, icon: Icon, roles }) => {
                if (roles && !roles.includes(role)) return null;
                const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(`${href}/`));

                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => onOpenChange(false)}
                    className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-fast ease-standard active:opacity-70 ${
                      active
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {label}
                  </Link>
                );
              })}
            </div>
          </nav>

          <div className="border-t border-border p-3">
            <button
              type="button"
              onClick={handleLogout}
              className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors duration-fast ease-standard active:opacity-70 hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
