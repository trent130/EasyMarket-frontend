import { UserRole } from '@/types/common';

export interface NavItem {
  path: string;
  label: string;
  icon: string; // Icon name as string
  roles: UserRole[];
  description?: string;
  badge?: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

// Define navigation items for each role
export const navigationConfig: Record<UserRole, NavSection[]> = {
  admin: [
    {
      title: 'Administration',
      items: [
        {
          path: '/dashboard',
          label: 'Admin Dashboard',
          icon: 'Dashboard',
          roles: ['admin'],
          description: 'System overview and metrics'
        },
        {
          path: '/dashboard/users',
          label: 'User Management',
          icon: 'People',
          roles: ['admin'],
          description: 'Manage all users and roles'
        },
        {
          path: '/dashboard/analytics',
          label: 'System Analytics',
          icon: 'Analytics',
          roles: ['admin'],
          description: 'Platform-wide analytics'
        },
        {
          path: '/dashboard/orders',
          label: 'All Orders',
          icon: 'ShoppingCart',
          roles: ['admin'],
          description: 'Monitor all platform orders'
        },
        {
          path: '/dashboard/customers',
          label: 'Customers',
          icon: 'People',
          roles: ['admin'],
          description: 'Customer management'
        }
      ]
    },
    {
      title: 'System',
      items: [
        {
          path: '/dashboard/messages',
          label: 'Messages',
          icon: 'Message',
          roles: ['admin'],
          description: 'Platform messages'
        },
        {
          path: '/dashboard/settings',
          label: 'Settings',
          icon: 'Settings',
          roles: ['admin'],
          description: 'System settings'
        }
      ]
    }
  ],

  customer: [
    {
      title: 'Shopping',
      items: [
        {
          path: '/dashboard',
          label: 'My Dashboard',
          icon: 'Dashboard',
          roles: ['customer'],
          description: 'Your shopping overview'
        },
        {
          path: '/dashboard/orders',
          label: 'My Orders',
          icon: 'ShoppingCart',
          roles: ['customer'],
          description: 'Track your orders'
        },
        {
          path: '/dashboard/messages',
          label: 'Messages',
          icon: 'Message',
          roles: ['customer'],
          description: 'Customer inquiries'
        }
      ]
    },
    {
      title: 'Account',
      items: [
        {
          path: '/dashboard/settings',
          label: 'Settings',
          icon: 'Settings',
          roles: ['customer'],
          description: 'Account preferences'
        }
      ]
    }
  ],

  student: [
    {
      title: 'Academic',
      items: [
        {
          path: '/dashboard',
          label: 'Student Dashboard',
          icon: 'Dashboard',
          roles: ['student'],
          description: 'Your academic overview'
        },
        {
          path: '/dashboard/textbooks',
          label: 'Textbooks',
          icon: 'MenuBook',
          roles: ['student'],
          description: 'Find and manage textbooks'
        },
        {
          path: '/dashboard/calendar',
          label: 'Academic Calendar',
          icon: 'CalendarToday',
          roles: ['student'],
          description: 'Important dates and events'
        }
      ]
    },
    {
      title: 'Marketplace',
      items: [
        {
          path: '/dashboard/orders',
          label: 'My Orders',
          icon: 'ShoppingCart',
          roles: ['student'],
          description: 'Track your purchases'
        },
        {
          path: '/dashboard/my-product',
          label: 'My Listings',
          icon: 'Store',
          roles: ['student'],
          description: 'Sell your textbooks'
        },
        {
          path: '/dashboard/messages',
          label: 'Messages',
          icon: 'Message',
          roles: ['student'],
          description: 'Chat with sellers'
        }
      ]
    },
    {
      title: 'Account',
      items: [
        {
          path: '/dashboard/settings',
          label: 'Settings',
          icon: 'Settings',
          roles: ['student'],
          description: 'Account preferences'
        }
      ]
    }
  ]
};

// Helper function to get navigation items for a specific role
export const getNavigationForRole = (role: UserRole): NavSection[] => {
  return navigationConfig[role] || [];
};

// Helper function to check if a user has access to a specific path
export const hasAccessToPath = (userRole: UserRole, path: string): boolean => {
  const sections = getNavigationForRole(userRole);
  return sections.some(section =>
    section.items.some(item => item.path === path)
  );
};

// Get all available paths for a role
export const getAvailablePathsForRole = (role: UserRole): string[] => {
  const sections = getNavigationForRole(role);
  return sections.flatMap(section => section.items.map(item => item.path));
};
