import {
  Dashboard,
  ShoppingCart,
  Inventory,
  People,
  Settings,
  Analytics,
  School,
  AdminPanelSettings,
  Store,
  Message,
  Assignment,
  BookOnline,
  AccountBalance,
  TrendingUp,
  Security,
  Notifications,
  Help,
  LocalLibrary,
  Class,
  Grade
} from '@mui/icons-material';
import { Calendar, Heart, ShoppingBag, User, CreditCard } from 'lucide-react';
import { UserRole } from '@/types/common';

export interface NavItem {
  path: string;
  label: string;
  icon: React.ReactNode;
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
          icon: <Dashboard />,
          roles: ['admin'],
          description: 'System overview and metrics'
        },
        {
          path: '/dashboard/users',
          label: 'User Management',
          icon: <People />,
          roles: ['admin'],
          description: 'Manage all users and roles'
        },
        {
          path: '/dashboard/analytics',
          label: 'System Analytics',
          icon: <Analytics />,
          roles: ['admin'],
          description: 'Platform-wide analytics'
        },
        {
          path: '/dashboard/orders',
          label: 'All Orders',
          icon: <ShoppingCart />,
          roles: ['admin'],
          description: 'Monitor all platform orders'
        }
      ]
    },
    {
      title: 'Platform Management',
      items: [
        {
          path: '/dashboard/products',
          label: 'Product Oversight',
          icon: <Inventory />,
          roles: ['admin'],
          description: 'Monitor all products'
        },
        {
          path: '/dashboard/categories',
          label: 'Categories',
          icon: <LocalLibrary />,
          roles: ['admin'],
          description: 'Manage product categories'
        },
        {
          path: '/dashboard/reports',
          label: 'Reports',
          icon: <Assignment />,
          roles: ['admin'],
          description: 'Generate system reports'
        },
        {
          path: '/dashboard/security',
          label: 'Security',
          icon: <Security />,
          roles: ['admin'],
          description: 'Security settings and logs'
        }
      ]
    },
    {
      title: 'System',
      items: [
        {
          path: '/dashboard/user/admin/profile',
          label: 'Admin Profile',
          icon: <AdminPanelSettings />,
          roles: ['admin'],
          description: 'Manage admin profile'
        },
        {
          path: '/dashboard/user/admin/activity',
          label: 'Admin Activity',
          icon: <TrendingUp />,
          roles: ['admin'],
          description: 'View admin activity logs'
        },
        {
          path: '/dashboard/settings',
          label: 'System Settings',
          icon: <AdminPanelSettings />,
          roles: ['admin'],
          description: 'Configure system settings'
        },
        {
          path: '/dashboard/notifications',
          label: 'Notifications',
          icon: <Notifications />,
          roles: ['admin'],
          description: 'System notifications'
        },
        {
          path: '/dashboard/support',
          label: 'Support Center',
          icon: <Help />,
          roles: ['admin'],
          description: 'Help and support'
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
          icon: <Dashboard />,
          roles: ['customer'],
          description: 'Your shopping overview'
        },
        {
          path: '/dashboard/orders',
          label: 'My Orders',
          icon: <ShoppingCart />,
          roles: ['customer'],
          description: 'Track your orders'
        },
        {
          path: '/dashboard/wishlist',
          label: 'Wishlist',
          icon: <Heart className="w-5 h-5" />,
          roles: ['customer'],
          description: 'Your saved items'
        },
        {
          path: '/dashboard/cart',
          label: 'Shopping Cart',
          icon: <ShoppingBag className="w-5 h-5" />,
          roles: ['customer'],
          description: 'Items ready to purchase'
        }
      ]
    },
    {
      title: 'Selling',
      items: [
        {
          path: '/dashboard/my-product',
          label: 'My Products',
          icon: <Store />,
          roles: ['customer'],
          description: 'Manage your listings'
        },
        {
          path: '/dashboard/sales',
          label: 'Sales Analytics',
          icon: <TrendingUp />,
          roles: ['customer'],
          description: 'Track your sales'
        },
        {
          path: '/dashboard/messages',
          label: 'Messages',
          icon: <Message />,
          roles: ['customer'],
          description: 'Customer inquiries'
        }
      ]
    },
    {
      title: 'Account',
      items: [
        {
          path: '/dashboard/user/customer/profile',
          label: 'Profile',
          icon: <User className="w-5 h-5" />,
          roles: ['customer'],
          description: 'Manage your profile'
        },
        {
          path: '/dashboard/user/customer/activity',
          label: 'Activity Log',
          icon: <TrendingUp />,
          roles: ['customer'],
          description: 'View your account activity'
        },
        {
          path: '/dashboard/payments',
          label: 'Payment Methods',
          icon: <CreditCard className="w-5 h-5" />,
          roles: ['customer'],
          description: 'Manage payment options'
        },
        {
          path: '/dashboard/settings',
          label: 'Settings',
          icon: <Settings />,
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
          icon: <Dashboard />,
          roles: ['student'],
          description: 'Your academic overview'
        },
        {
          path: '/dashboard/textbooks',
          label: 'Textbooks',
          icon: <BookOnline />,
          roles: ['student'],
          description: 'Find and manage textbooks'
        },
        {
          path: '/dashboard/courses',
          label: 'My Courses',
          icon: <Class />,
          roles: ['student'],
          description: 'Course materials and resources'
        },
        {
          path: '/dashboard/assignments',
          label: 'Assignments',
          icon: <Assignment />,
          roles: ['student'],
          description: 'Track your assignments'
        }
      ]
    },
    {
      title: 'Marketplace',
      items: [
        {
          path: '/dashboard/orders',
          label: 'My Orders',
          icon: <ShoppingCart />,
          roles: ['student'],
          description: 'Track your purchases'
        },
        {
          path: '/dashboard/my-product',
          label: 'My Listings',
          icon: <Store />,
          roles: ['student'],
          description: 'Sell your textbooks'
        },
        {
          path: '/dashboard/wishlist',
          label: 'Wishlist',
          icon: <Heart className="w-5 h-5" />,
          roles: ['student'],
          description: 'Saved textbooks'
        },
        {
          path: '/dashboard/messages',
          label: 'Messages',
          icon: <Message />,
          roles: ['student'],
          description: 'Chat with sellers'
        }
      ]
    },
    {
      title: 'Student Life',
      items: [
        {
          path: '/dashboard/calendar',
          label: 'Academic Calendar',
          icon: <Calendar className="w-5 h-5" />,
          roles: ['student'],
          description: 'Important dates and events'
        },
        {
          path: '/dashboard/grades',
          label: 'Grades',
          icon: <Grade />,
          roles: ['student'],
          description: 'View your grades'
        },
        {
          path: '/dashboard/user/student/profile',
          label: 'Student Profile',
          icon: <School />,
          roles: ['student'],
          description: 'Manage your student info'
        },
        {
          path: '/dashboard/user/student/activity',
          label: 'Activity Log',
          icon: <TrendingUp />,
          roles: ['student'],
          description: 'View your account activity'
        },
        {
          path: '/dashboard/settings',
          label: 'Settings',
          icon: <Settings />,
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
