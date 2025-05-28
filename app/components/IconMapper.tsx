import React from 'react';
import {
  Dashboard,
  People,
  Analytics,
  ShoppingCart,
  Inventory,
  LocalLibrary,
  Assignment,
  Security,
  AdminPanelSettings,
  TrendingUp,
  Settings,
  Notifications,
  Help,
  Favorite,
  Store,
  Message,
  Person,
  MenuBook,
  Class,
  Grade,
  School,
  CalendarToday
} from '@mui/icons-material';
import { Heart, ShoppingBag, User, CreditCard, Calendar } from 'lucide-react';

interface IconMapperProps {
  iconName: string;
  className?: string;
}

/**
 * Maps string icon names to actual icon components
 * This allows us to use string identifiers in configuration files
 * while still rendering proper React components
 */
export const IconMapper: React.FC<IconMapperProps> = ({ iconName, className = '' }) => {
  const iconMap: Record<string, React.ReactNode> = {
    // Material-UI Icons
    Dashboard: <Dashboard className={className} />,
    People: <People className={className} />,
    Analytics: <Analytics className={className} />,
    ShoppingCart: <ShoppingCart className={className} />,
    Inventory: <Inventory className={className} />,
    LocalLibrary: <LocalLibrary className={className} />,
    Assignment: <Assignment className={className} />,
    Security: <Security className={className} />,
    AdminPanelSettings: <AdminPanelSettings className={className} />,
    TrendingUp: <TrendingUp className={className} />,
    Settings: <Settings className={className} />,
    Notifications: <Notifications className={className} />,
    Help: <Help className={className} />,
    Favorite: <Favorite className={className} />,
    Store: <Store className={className} />,
    Message: <Message className={className} />,
    Person: <Person className={className} />,
    MenuBook: <MenuBook className={className} />,
    Class: <Class className={className} />,
    Grade: <Grade className={className} />,
    School: <School className={className} />,
    CalendarToday: <CalendarToday className={className} />,
    
    // Lucide Icons
    Heart: <Heart className={`w-5 h-5 ${className}`} />,
    ShoppingBag: <ShoppingBag className={`w-5 h-5 ${className}`} />,
    User: <User className={`w-5 h-5 ${className}`} />,
    CreditCard: <CreditCard className={`w-5 h-5 ${className}`} />,
    Calendar: <Calendar className={`w-5 h-5 ${className}`} />,
  };

  // Return the mapped icon or a default icon if not found
  return (
    <span className="flex items-center justify-center">
      {iconMap[iconName] || <Dashboard className={className} />}
    </span>
  );
};

/**
 * Hook to get an icon component by name
 */
export const useIcon = (iconName: string, className?: string) => {
  return <IconMapper iconName={iconName} className={className} />;
};

/**
 * Get all available icon names
 */
export const getAvailableIcons = (): string[] => {
  return [
    'Dashboard',
    'People',
    'Analytics',
    'ShoppingCart',
    'Inventory',
    'LocalLibrary',
    'Assignment',
    'Security',
    'AdminPanelSettings',
    'TrendingUp',
    'Settings',
    'Notifications',
    'Help',
    'Favorite',
    'Store',
    'Message',
    'Person',
    'MenuBook',
    'Class',
    'Grade',
    'School',
    'CalendarToday',
    'Heart',
    'ShoppingBag',
    'User',
    'CreditCard',
    'Calendar'
  ];
};
