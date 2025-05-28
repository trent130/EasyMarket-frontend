"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import {
  Dashboard,
  ShoppingCart,
  Inventory,
  People,
  Settings,
  Analytics,
  Menu,
  Close,
  Person,
  Message
} from '@mui/icons-material';
import { Calendar } from 'lucide-react';
import ProtectedRoute from './ProtectedRoute';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { user } = useAuth();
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

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: <Dashboard /> },
    { path: '/dashboard/my-product', label: 'Products', icon: <Inventory /> },
    { path: '/dashboard/orders', label: 'Orders', icon: <ShoppingCart /> },
    { path: '/dashboard/customers', label: 'Customers', icon: <People /> },
    { path: '/dashboard/textbooks', label: 'Textbooks', icon: <Inventory /> },
    { path: '/dashboard/analytics', label: 'Analytics', icon: <Analytics /> },
    { path: '/dashboard/calendar', label: 'Calendar', icon: <Calendar className="w-5 h-5" /> },
    { path: '/dashboard/messages', label: 'Messages', icon: <Message /> },
    { path: '/dashboard/settings', label: 'Settings', icon: <Settings /> },
  ];

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-gray-100 pt-16">
        {/* Sidebar Toggle Button (Mobile) */}
        <button
          id="sidebar-toggle"
          className="fixed bottom-4 right-4 z-40 md:hidden bg-blue-600 text-white p-3 rounded-full shadow-lg"
          onClick={toggleSidebar}
          aria-label="Toggle Sidebar"
        >
          {sidebarOpen ? <Close /> : <Menu />}
        </button>

        {/* Sidebar */}
        <aside
          id="sidebar"
          className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-white shadow-lg pt-16 transition-transform duration-300 ease-in-out md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            } flex flex-col`}
        >
          {/* User Profile Section */}
          <div className="p-4 border-b border-gray-200 mt-4">
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold">
                {user?.firstName?.charAt(0) || user?.username?.charAt(0) || 'U'}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{user?.firstName || user?.username || 'User'}</p>
                <p className="text-xs text-gray-500 truncate">{user?.email || ''}</p>
              </div>
            </div>
          </div>

          {/* Navigation Links - Using flex-grow to push footer down */}
          <nav className="flex-grow overflow-y-auto px-2 py-4">
            <div className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors ${isActive(item.path)
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  <span className="flex-shrink-0 min-w-[24px] mr-3 flex items-center justify-center">{item.icon}</span>
                  <span className="whitespace-nowrap overflow-hidden text-ellipsis">{item.label}</span>
                </Link>
              ))}
            </div>
          </nav>

          {/* Footer Links - Now using border-t instead of absolute positioning */}
          <div className="flex-shrink-0 p-4 border-t border-gray-200">
            <Link
              href="/dashboard/user/profile"
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-100"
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

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-6 md:ml-64 pt-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
};

export default DashboardLayout;