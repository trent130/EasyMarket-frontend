"use client";

import { useState } from 'react';
import { DashboardSidebar } from '@/components/DashboardSidebar';
import { DashboardHeader } from '@/components/DashboardHeader';
import { DashboardMobileNav } from '@/components/DashboardMobileNav';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex h-[100dvh] bg-background overflow-hidden">
      {/* Static sidebar — sticks while content scrolls */}
      <DashboardSidebar />

      {/* Right column: header + scrollable content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <DashboardHeader onMenuOpen={() => setMobileNavOpen(true)} />
        <DashboardMobileNav open={mobileNavOpen} onOpenChange={setMobileNavOpen} />
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div className="p-6 max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
