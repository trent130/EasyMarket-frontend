"use client";

import React, { useState } from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Box,
  Avatar,
  Chip,
  IconButton,
  Collapse,
  useTheme,
  useMediaQuery,
  Tooltip,
} from '@mui/material';
import {
  Dashboard,
  ShoppingCart,
  Favorite,
  Store,
  Message,
  Person,
  TrendingUp,
  CreditCard,
  Settings,
  ExpandLess,
  ExpandMore,
  MenuBook,
  Class,
  Assignment,
  CalendarToday,
  Grade,
  School,
  Inventory,
  LocalLibrary,
  Assignment as ReportIcon,
  Security,
  AdminPanelSettings,
  Notifications,
  Help,
  People,
  Analytics,
} from '@mui/icons-material';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/common';
import { navigationConfig } from '@/config/navigation';

const DRAWER_WIDTH = 280;
const DRAWER_WIDTH_COLLAPSED = 64;

// Icon mapping for Material-UI icons
const iconMap: Record<string, React.ComponentType> = {
  Dashboard,
  ShoppingCart,
  Favorite,
  Store,
  Message,
  Person,
  TrendingUp,
  CreditCard,
  Settings,
  MenuBook,
  Class,
  Assignment,
  CalendarToday,
  Grade,
  School,
  Inventory,
  LocalLibrary,
  ReportIcon,
  Security,
  AdminPanelSettings,
  Notifications,
  Help,
  People,
  Analytics,
};

interface ModernSidebarProps {
  open: boolean;
  onToggle: () => void;
}

export const ModernSidebar: React.FC<ModernSidebarProps> = ({ open, onToggle }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const pathname = usePathname();
  const { user } = useAuth();
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  const userRole = (user?.role as UserRole) || 'customer';
  const navigationSections = navigationConfig[userRole] || [];

  const handleSectionToggle = (sectionTitle: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionTitle]: !prev[sectionTitle]
    }));
  };

  const isActive = (path: string) => {
    return pathname === path;
  };

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return 'error';
      case 'student':
        return 'primary';
      case 'customer':
        return 'success';
      default:
        return 'default';
    }
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return <AdminPanelSettings />;
      case 'student':
        return <School />;
      case 'customer':
        return <Store />;
      default:
        return <Person />;
    }
  };

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box
        sx={{
          p: open ? 2 : 1,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: open ? 'flex-start' : 'center',
        }}
      >
        {/* Background Pattern - only show when expanded */}
        {open && (
          <>
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: '100px',
                height: '100px',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '50%',
                transform: 'translate(30px, -30px)',
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: '60px',
                height: '60px',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '50%',
                transform: 'translate(-20px, 20px)',
              }}
            />
          </>
        )}

        <Box sx={{ position: 'relative', zIndex: 1 }}>
          {open ? (
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Avatar
                sx={{
                  bgcolor: 'rgba(255,255,255,0.2)',
                  width: 40,
                  height: 40,
                  mr: 2,
                  border: '2px solid rgba(255,255,255,0.3)',
                }}
              >
                {user?.firstName?.charAt(0) || user?.username?.charAt(0) || 'U'}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.1rem' }}>
                  {user?.firstName || user?.username || 'User'}
                </Typography>
                <Chip
                  icon={getRoleIcon(userRole)}
                  label={userRole.charAt(0).toUpperCase() + userRole.slice(1)}
                  size="small"
                  color={getRoleColor(userRole)}
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.2)',
                    color: 'white',
                    fontSize: '0.75rem',
                    height: '24px',
                    '& .MuiChip-icon': {
                      color: 'white',
                    },
                  }}
                />
              </Box>
            </Box>
          ) : (
            <Avatar
              sx={{
                bgcolor: 'rgba(255,255,255,0.2)',
                width: 32,
                height: 32,
                border: '2px solid rgba(255,255,255,0.3)',
              }}
            >
              {user?.firstName?.charAt(0) || user?.username?.charAt(0) || 'U'}
            </Avatar>
          )}
        </Box>
      </Box>

      {/* Navigation */}
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {open ? (
          // Expanded navigation
          navigationSections.map((section, _sectionIndex) => (
            <Box key={section.title}>
              <ListItemButton
                onClick={() => handleSectionToggle(section.title)}
                sx={{
                  px: 2,
                  py: 1,
                  backgroundColor: expandedSections[section.title] ? 'rgba(0,0,0,0.04)' : 'transparent',
                  '&:hover': {
                    backgroundColor: 'rgba(0,0,0,0.08)',
                  },
                }}
              >
                <ListItemText
                  primary={
                    <Typography
                      variant="subtitle2"
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        color: 'text.secondary',
                      }}
                    >
                      {section.title}
                    </Typography>
                  }
                />
                {expandedSections[section.title] ? <ExpandLess /> : <ExpandMore />}
              </ListItemButton>

              <Collapse in={expandedSections[section.title]} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {section.items.map((item) => {
                    const IconComponent = iconMap[item.icon] || Dashboard;
                    const active = isActive(item.path);

                    return (
                      <ListItem key={item.path} disablePadding>
                        <Tooltip title={item.description || item.label} placement="right">
                          <ListItemButton
                            component={Link}
                            href={item.path}
                            sx={{
                              pl: 4,
                              py: 1.5,
                              mx: 1,
                              borderRadius: 2,
                              backgroundColor: active ? 'primary.main' : 'transparent',
                              color: active ? 'primary.contrastText' : 'text.primary',
                              '&:hover': {
                                backgroundColor: active ? 'primary.dark' : 'action.hover',
                              },
                              transition: 'all 0.2s ease-in-out',
                              position: 'relative',
                              '&::before': active ? {
                                content: '""',
                                position: 'absolute',
                                left: -8,
                                top: '50%',
                                transform: 'translateY(-50%)',
                                width: 4,
                                height: 20,
                                backgroundColor: 'primary.main',
                                borderRadius: '0 2px 2px 0',
                              } : {},
                            }}
                          >
                            <ListItemIcon
                              sx={{
                                minWidth: 40,
                                color: active ? 'primary.contrastText' : 'text.secondary',
                              }}
                            >
                              <IconComponent fontSize="small" />
                            </ListItemIcon>
                            <ListItemText
                              primary={
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontWeight: active ? 600 : 400,
                                    fontSize: '0.875rem',
                                  }}
                                >
                                  {item.label}
                                </Typography>
                              }
                            />
                            {item.badge && (
                              <Chip
                                label={item.badge}
                                size="small"
                                color="error"
                                sx={{
                                  height: 20,
                                  fontSize: '0.7rem',
                                  '& .MuiChip-label': {
                                    px: 1,
                                  },
                                }}
                              />
                            )}
                          </ListItemButton>
                        </Tooltip>
                      </ListItem>
                    );
                  })}
                </List>
              </Collapse>
            </Box>
          ))
        ) : (
          // Collapsed navigation - show only icons
          <List>
            {navigationSections.flatMap(section => section.items).map((item) => {
              const IconComponent = iconMap[item.icon] || Dashboard;
              const active = isActive(item.path);

              return (
                <ListItem key={item.path} disablePadding>
                  <Tooltip title={item.label} placement="right">
                    <ListItemButton
                      component={Link}
                      href={item.path}
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        py: 2,
                        mx: 1,
                        borderRadius: 2,
                        backgroundColor: active ? 'primary.main' : 'transparent',
                        color: active ? 'primary.contrastText' : 'text.secondary',
                        '&:hover': {
                          backgroundColor: active ? 'primary.dark' : 'action.hover',
                        },
                        transition: 'all 0.2s ease-in-out',
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 'auto',
                          color: active ? 'primary.contrastText' : 'text.secondary',
                        }}
                      >
                        <IconComponent fontSize="small" />
                      </ListItemIcon>
                    </ListItemButton>
                  </Tooltip>
                </ListItem>
              );
            })}
          </List>
        )}
      </Box>

      {/* Footer */}
      <Box sx={{ p: open ? 2 : 1, borderTop: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: open ? 'space-between' : 'center' }}>
          {open ? (
            <>
              <Typography variant="caption" color="text.secondary">
                EasyMarket v1.0
              </Typography>
              <IconButton size="small" onClick={onToggle}>
                <ExpandLess sx={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }} />
              </IconButton>
            </>
          ) : (
            <IconButton size="small" onClick={onToggle}>
              <ExpandMore />
            </IconButton>
          )}
        </Box>
      </Box>
    </Box>
  );

  return (
    <Drawer
      variant={isMobile ? 'temporary' : 'persistent'}
      anchor="left"
      open={open}
      onClose={onToggle}
      sx={{
        width: open ? DRAWER_WIDTH : DRAWER_WIDTH_COLLAPSED,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: open ? DRAWER_WIDTH : DRAWER_WIDTH_COLLAPSED,
          boxSizing: 'border-box',
          border: 'none',
          boxShadow: '0 0 20px rgba(0,0,0,0.1)',
          transition: 'width 0.3s ease-in-out',
          overflow: 'hidden',
          top: '64px', // Position below AppBar
          height: 'calc(100vh - 64px)', // Adjust height
          zIndex: theme.zIndex.drawer,
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};
