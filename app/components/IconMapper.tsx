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
    Dashboard: <Dashboard className={`w-5 h-5 ${className}`} />,
    People: <People className={`w-5 h-5 ${className}`} />,
    Analytics: <Analytics className={`w-5 h-5 ${className}`} />,
    ShoppingCart: <ShoppingCart className={`w-5 h-5 ${className}`} />,
    Inventory: <Inventory className={`w-5 h-5 ${className}`} />,
    LocalLibrary: <LocalLibrary className={`w-5 h-5 ${className}`} />,
    Assignment: <Assignment className={`w-5 h-5 ${className}`} />,
    Security: <Security className={`w-5 h-5 ${className}`} />,
    AdminPanelSettings: <AdminPanelSettings className={`w-5 h-5 ${className}`} />,
    TrendingUp: <TrendingUp className={`w-5 h-5 ${className}`} />,
    Settings: <Settings className={`w-5 h-5 ${className}`} />,
    Notifications: <Notifications className={`w-5 h-5 ${className}`} />,
    Help: <Help className={`w-5 h-5 ${className}`} />,
    Favorite: <Favorite className={`w-5 h-5 ${className}`} />,
    Store: <Store className={`w-5 h-5 ${className}`} />,
    Message: <Message className={`w-5 h-5 ${className}`} />,
    Person: <Person className={`w-5 h-5 ${className}`} />,
    MenuBook: <MenuBook className={`w-5 h-5 ${className}`} />,
    Class: <Class className={`w-5 h-5 ${className}`} />,
    Grade: <Grade className={`w-5 h-5 ${className}`} />,
    School: <School className={`w-5 h-5 ${className}`} />,
    CalendarToday: <CalendarToday className={`w-5 h-5 ${className}`} />,
    
    // Lucide Icons
    Heart: <Heart className={`w-5 h-5 ${className}`} />,
    ShoppingBag: <ShoppingBag className={`w-5 h-5 ${className}`} />,
    User: <User className={`w-5 h-5 ${className}`} />,
    CreditCard: <CreditCard className={`w-5 h-5 ${className}`} />,
    Calendar: <Calendar className={`w-5 h-5 ${className}`} />,
  };

  // Return the mapped icon or a default icon if not found
  return (
    <span className="w-5 h-5 flex items-center justify-start">
      {iconMap[iconName] || <Dashboard className={`w-5 h-5 ${className}`} />}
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
