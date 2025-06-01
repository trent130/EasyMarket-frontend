"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import {
  Menu,
  Close,
  Person,
  AdminPanelSettings,
  School,
  Store
} from '@mui/icons-material';
import ProtectedRoute from './ProtectedRoute';
import { getNavigationForRole, hasAccessToPath } from '@/config/navigation';
import { UserRole } from '@/types/common';
import { Badge } from '@/components/ui/badge';
// import { RoleSwitcher } from '@/components/RoleSwitcher';
import { IconMapper } from '@/components/IconMapper';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  // Close sidebar on route change on mobile
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const sidebar = document.getElementById('sidebar');
      const toggleButton = document.getElementById('sidebar-toggle');

      if (
        sidebar &&
        !sidebar.contains(event.target as Node) &&
        toggleButton &&
        !toggleButton.contains(event.target as Node) &&
        sidebarOpen
      ) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [sidebarOpen]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const isActive = (path: string) => {
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  // Get navigation items based on user role
  const userRole = (user?.role as UserRole) || 'customer';
  const navigationSections = getNavigationForRole(userRole);

  // Helper function to get role-specific styling
  const getRoleStyles = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return {
          bgColor: 'bg-destructive/10',
          textColor: 'text-destructive',
          icon: <AdminPanelSettings className="w-4 h-4" />,
          label: 'Administrator'
        };
      case 'student':
        return {
          bgColor: 'bg-primary/10',
          textColor: 'text-primary',
          icon: <School className="w-4 h-4" />,
          label: 'Student'
        };
      case 'customer':
        return {
          bgColor: 'bg-green-500/10',
          textColor: 'text-green-500',
          icon: <Store className="w-4 h-4" />,
          label: 'Customer'
        };
      default:
        return {
          bgColor: 'bg-muted',
          textColor: 'text-muted-foreground',
          icon: <Person className="w-4 h-4" />,
          label: 'User'
        };
    }
  };

  const roleStyles = getRoleStyles(userRole);

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-background pt-16">
        {/* Sidebar Toggle Button (Mobile) */}
        <button
          id="sidebar-toggle"
          className="fixed bottom-4 right-4 z-40 md:hidden bg-primary text-primary-foreground p-3 rounded-full shadow-lg hover:bg-primary/90 transition-colors"
          onClick={toggleSidebar}
          aria-label="Toggle Sidebar"
        >
          {sidebarOpen ? <Close /> : <Menu />}
        </button>

        {/* Sidebar */}
        <aside
          id="sidebar"
          className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-sidebar-background shadow-lg top-16 transition-transform duration-300 ease-in-out md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            } flex flex-col border-r border-sidebar-border`}
        >
          {/* User Profile Section */}
          <div className="p-4 border-b border-sidebar-border">
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full ${roleStyles.bgColor} flex items-center justify-center ${roleStyles.textColor} font-semibold`}>
                {user?.firstName?.charAt(0) || user?.username?.charAt(0) || 'U'}
              </div>
              <div className="ml-3 flex-1">
                <p className="text-sm font-medium text-sidebar-foreground">{user?.firstName || user?.username || 'User'}</p>
                <p className="text-xs text-sidebar-foreground/70 truncate">{user?.email || ''}</p>
                <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${roleStyles.bgColor} ${roleStyles.textColor} mt-1`}>
                  {roleStyles.icon}
                  <span className="ml-1">{roleStyles.label}</span>
                </div>
              </div>
            </div>
            {/* Additional role-specific info */}
            {userRole === 'student' && user?.studentId && (
              <div className="mt-2 text-xs text-sidebar-foreground/60">
                Student ID: {user.studentId}
                {user.course && <span className="block">Course: {user.course}</span>}
                {user.year && <span className="block">Year: {user.year}</span>}
              </div>
            )}
            {userRole === 'admin' && user?.department && (
              <div className="mt-2 text-xs text-sidebar-foreground/60">
                Department: {user.department}
              </div>
            )}
          </div>

          {/* Navigation Links - Using flex-grow to push footer down */}
          <nav className="flex-grow overflow-y-auto px-2 py-4">
            <div className="space-y-6">
              {navigationSections.map((section, sectionIndex) => (
                <div key={sectionIndex}>
                  {/* Section Title */}
                  <h3 className="px-4 text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider mb-2">
                    {section.title}
                  </h3>

                  {/* Section Items */}
                  <div className="space-y-1">
                    {section.items.map((item) => (
                      <Link
                        key={item.path}
                        href={item.path}
                        className={`flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors group ${
                          isActive(item.path)
                            ? 'bg-sidebar-accent text-sidebar-primary border-r-2 border-sidebar-primary'
                            : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                        }`}
                        title={item.description}
                      >
                        <span className="flex-shrink-0 min-w-[24px] mr-3 flex items-center justify-center">
                          <IconMapper iconName={item.icon} />
                        </span>
                        <span className="whitespace-nowrap overflow-hidden text-ellipsis flex-1">
                          {item.label}
                        </span>
                        {item.badge && (
                          <Badge variant="secondary" className="ml-2 text-xs">
                            {item.badge}
                          </Badge>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </nav>

          {/* Footer Links - Now using border-t instead of absolute positioning */}
          <div className="flex-shrink-0 p-4 border-t border-sidebar-border">
            <Link
              href="/dashboard/user/profile"
              className="flex items-center px-4 py-2 text-sm font-medium text-sidebar-foreground rounded-md hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
            >
              <Person className="flex-shrink-0 min-w-[24px] mr-3" />
              Profile
            </Link>
          </div>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col md:ml-64">
          {/* Dashboard Header */}
          {/* <header className="bg-white shadow-sm border-b border-gray-200 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-md text-gray-600 hover:bg-gray-100 md:hidden"
              >
                {sidebarOpen ? <Close /> : <Menu />}
              </button>
              <h1 className="text-xl font-semibold text-gray-900 ml-2 md:ml-0">
                EasyMarket Dashboard
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              {/* Role Switcher for Development 
              <RoleSwitcher variant="chip" />
            </div>
          </header> */}

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto bg-background">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default DashboardLayout;