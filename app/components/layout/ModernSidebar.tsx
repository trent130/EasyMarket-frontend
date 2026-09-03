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
  alpha,
  Divider,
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
  ChevronLeft,
  ChevronRight,
} from '@mui/icons-material';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/common';
import { navigationConfig } from '@/config/navigation';

const DRAWER_WIDTH = 280;
const DRAWER_WIDTH_COLLAPSED = 72;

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
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const userRole = (user?.user_type as UserRole) || 'customer';
  const navigationSections = navigationConfig[userRole] || [];

  const handleSectionToggle = (sectionTitle: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionTitle]: !prev[sectionTitle]
    }));
  };

  const isActive = (path: string) => {
    return path === '/dashboard'
      ? pathname === path
      : pathname === path || pathname.startsWith(`${path}/`);
  };

  const getRoleGradient = (_role: UserRole) => {
    return theme.palette.mode === 'dark'
      ? 'linear-gradient(160deg, hsl(143,50%,22%) 0%, hsl(143,55%,30%) 100%)'
      : 'linear-gradient(160deg, hsl(143,55%,18%) 0%, hsl(143,50%,28%) 100%)';
  };

  const getRoleColor = (_role: UserRole) => {
    return theme.palette.mode === 'dark' ? 'hsl(143,55%,52%)' : 'hsl(143,55%,23%)';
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
    <Box 
      sx={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column',
        background: theme.palette.mode === 'dark' 
          ? 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)'
          : '#ffffff',
      }}
    >
      {/* Modern Header with Glassmorphism */}
      <Box
        sx={{
          p: open ? 3 : 2,
          background: getRoleGradient(userRole),
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: open ? 'flex-start' : 'center',
          minHeight: open ? 140 : 100,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {/* Animated Background Elements */}
        <Box
          sx={{
            position: 'absolute',
            top: -50,
            right: -50,
            width: 150,
            height: 150,
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '50%',
            animation: 'float 6s ease-in-out infinite',
            '@keyframes float': {
              '0%, 100%': { transform: 'translate(0, 0)' },
              '50%': { transform: 'translate(-20px, 20px)' },
            },
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: -30,
            left: -30,
            width: 100,
            height: 100,
            background: 'rgba(255,255,255,0.08)',
            borderRadius: '50%',
            animation: 'float 8s ease-in-out infinite',
            animationDelay: '1s',
          }}
        />

        <Box sx={{ position: 'relative', zIndex: 1, width: '100%' }}>
          {open ? (
            <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Avatar
              sx={{
                    bgcolor: 'rgba(255,255,255,0.25)',
                    width: 56,
                    height: 56,
                mr: 2,
                    border: '3px solid rgba(255,255,255,0.4)',
                    fontSize: '1.5rem',
                    fontWeight: 700,
                    boxShadow: '0 8px 16px rgba(0,0,0,0.2)',
                    backdropFilter: 'blur(10px)',
                  }}
                >
                  {user?.first_name?.charAt(0) || user?.username?.charAt(0) || 'U'}
            </Avatar>
            <Box sx={{ flex: 1 }}>
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      fontWeight: 700, 
                      fontSize: '1.2rem',
                      color: 'white',
                      mb: 0.5,
                      textShadow: '0 2px 4px rgba(0,0,0,0.2)',
                    }}
                  >
                    {user?.first_name || user?.username || 'User'}
                  </Typography>
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      color: 'rgba(255,255,255,0.9)',
                      display: 'block',
                      mb: 1,
                      fontSize: '0.75rem',
                    }}
                  >
                    {user?.email || 'user@example.com'}
              </Typography>
              <Chip
                icon={getRoleIcon(userRole)}
                label={userRole.charAt(0).toUpperCase() + userRole.slice(1)}
                size="small"
                sx={{
                      bgcolor: 'rgba(255,255,255,0.25)',
                      backdropFilter: 'blur(10px)',
                  color: 'white',
                  fontSize: '0.75rem',
                      fontWeight: 600,
                      height: '26px',
                      border: '1px solid rgba(255,255,255,0.3)',
                  '& .MuiChip-icon': {
                    color: 'white',
                        fontSize: '1rem',
                  },
                }}
              />
            </Box>
          </Box>
            </Box>
          ) : (
            <Tooltip title={`${user?.first_name || user?.username || 'User'} (${userRole})`} placement="right">
              <Avatar
                sx={{
                  bgcolor: 'rgba(255,255,255,0.25)',
                  width: 44,
                  height: 44,
                  border: '3px solid rgba(255,255,255,0.4)',
                  fontSize: '1.2rem',
                  fontWeight: 700,
                  boxShadow: '0 8px 16px rgba(0,0,0,0.2)',
                  backdropFilter: 'blur(10px)',
                }}
              >
                {user?.first_name?.charAt(0) || user?.username?.charAt(0) || 'U'}
              </Avatar>
            </Tooltip>
          )}
        </Box>
      </Box>

      {/* Navigation with Modern Styling */}
      <Box sx={{ flex: 1, overflow: 'auto', py: 2 }}>
        {open ? (
          // Expanded navigation
          navigationSections.map((section, sectionIndex) => (
            <Box key={section.title} sx={{ mb: 1 }}>
            {(() => {
              const sectionId = `dashboard-section-${section.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
              return (
                <React.Fragment>
            <ListItemButton
              onClick={() => handleSectionToggle(section.title)}
              aria-expanded={expandedSections[section.title] !== false}
              aria-controls={sectionId}
              sx={{
                  px: 3,
                py: 1,
                  mx: 2,
                  borderRadius: 2,
                  backgroundColor: 'transparent',
                '&:hover': {
                    backgroundColor: alpha(getRoleColor(userRole), 0.08),
                },
                  transition: 'all 0.2s ease',
              }}
            >
              <ListItemText
                primary={
                  <Typography
                      variant="overline"
                    sx={{
                        fontWeight: 700,
                        fontSize: '0.7rem',
                        letterSpacing: '1.2px',
                        color: getRoleColor(userRole),
                    }}
                  >
                    {section.title}
                  </Typography>
                }
              />
                {expandedSections[section.title] ? (
                  <ExpandLess sx={{ fontSize: '1.2rem', color: getRoleColor(userRole) }} />
                ) : (
                  <ExpandMore sx={{ fontSize: '1.2rem', color: getRoleColor(userRole) }} />
                )}
            </ListItemButton>

            <Collapse id={sectionId} in={expandedSections[section.title] !== false} timeout="auto" unmountOnExit>
                <List component="div" disablePadding sx={{ mt: 0.5 }}>
                {section.items.map((item) => {
                  const IconComponent = iconMap[item.icon] || Dashboard;
                  const active = isActive(item.path);
                    const isHovered = hoveredItem === item.path;

                  return (
                      <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                        <ListItemButton
                          component={Link}
                          href={item.path}
                          onMouseEnter={() => setHoveredItem(item.path)}
                          onMouseLeave={() => setHoveredItem(null)}
                          sx={{
                            pl: 3,
                            pr: 2,
                            py: 1.5,
                            mx: 2,
                            borderRadius: 2,
                            backgroundColor: active 
                              ? getRoleGradient(userRole)
                              : 'transparent',
                            color: active ? 'white' : 'text.primary',
                            transform: isHovered ? 'translateX(4px)' : 'translateX(0)',
                            boxShadow: active 
                              ? `0 4px 12px ${alpha(getRoleColor(userRole), 0.3)}`
                              : 'none',
                            '&:hover': {
                              backgroundColor: active 
                                ? getRoleGradient(userRole)
                                : alpha(getRoleColor(userRole), 0.08),
                            },
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            position: 'relative',
                            overflow: 'hidden',
                            '&::before': {
                              content: '""',
                              position: 'absolute',
                              left: 0,
                              top: 0,
                              bottom: 0,
                              width: 4,
                              background: getRoleGradient(userRole),
                              opacity: active ? 1 : 0,
                              transition: 'opacity 0.3s ease',
                            },
                          }}
                        >
                          <ListItemIcon
                            sx={{
                              minWidth: 40,
                              color: active ? 'white' : getRoleColor(userRole),
                              transform: isHovered ? 'scale(1.1)' : 'scale(1)',
                              transition: 'transform 0.2s ease',
                            }}
                          >
                            <IconComponent />
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: active ? 600 : 500,
                                  fontSize: '0.9rem',
                                }}
                              >
                                {item.label}
                              </Typography>
                            }
                            secondary={item.description && !active ? (
                              <Typography
                                variant="caption"
                                sx={{
                                  color: 'text.secondary',
                                  fontSize: '0.7rem',
                                  display: isHovered ? 'block' : 'none',
                                }}
                              >
                                {item.description}
                              </Typography>
                            ) : null}
                          />
                          {item.badge && (
                            <Chip
                              label={item.badge}
                              size="small"
                              sx={{
                                height: 22,
                                fontSize: '0.7rem',
                                fontWeight: 600,
                                background: active 
                                  ? 'rgba(255,255,255,0.25)'
                                  : alpha(getRoleColor(userRole), 0.15),
                                color: active ? 'white' : getRoleColor(userRole),
                                border: `1px solid ${active ? 'rgba(255,255,255,0.3)' : alpha(getRoleColor(userRole), 0.3)}`,
                                '& .MuiChip-label': {
                                  px: 1.5,
                                },
                              }}
                            />
                          )}
                        </ListItemButton>
                    </ListItem>
                  );
                })}
              </List>
            </Collapse>

              {sectionIndex < navigationSections.length - 1 && (
                <Divider sx={{ my: 2, mx: 3, opacity: 0.3 }} />
              )}
                </React.Fragment>
              );
            })()}
            </Box>
          ))
        ) : (
          // Collapsed navigation - enhanced icons
          <List sx={{ px: 1 }}>
            {navigationSections.flatMap(section => section.items).map((item) => {
              const IconComponent = iconMap[item.icon] || Dashboard;
              const active = isActive(item.path);
              const isHovered = hoveredItem === item.path;

              return (
                <ListItem key={item.path} disablePadding sx={{ mb: 1 }}>
                  <Tooltip 
                    title={
                      <Box>
                        <Typography variant="body2" fontWeight={600}>{item.label}</Typography>
                        {item.description && (
                          <Typography variant="caption" color="inherit" sx={{ opacity: 0.8 }}>
                            {item.description}
                          </Typography>
                        )}
          </Box>
                    } 
                    placement="right"
                    arrow
                  >
                    <ListItemButton
                      component={Link}
                      href={item.path}
                      onMouseEnter={() => setHoveredItem(item.path)}
                      onMouseLeave={() => setHoveredItem(null)}
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        py: 1.8,
                        borderRadius: 2,
                        backgroundColor: active 
                          ? getRoleGradient(userRole)
                          : 'transparent',
                        color: active ? 'white' : getRoleColor(userRole),
                        transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                        boxShadow: active 
                          ? `0 4px 12px ${alpha(getRoleColor(userRole), 0.3)}`
                          : 'none',
                        '&:hover': {
                          backgroundColor: active 
                            ? getRoleGradient(userRole)
                            : alpha(getRoleColor(userRole), 0.12),
                        },
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        position: 'relative',
                        '&::after': item.badge ? {
                          content: `"${item.badge}"`,
                          position: 'absolute',
                          top: 4,
                          right: 4,
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          background: '#ff1744',
                          color: 'white',
                          fontSize: '0.65rem',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        } : {},
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 'auto',
                          color: 'inherit',
                          display: 'flex',
                          justifyContent: 'center',
                        }}
                      >
                        <IconComponent />
                      </ListItemIcon>
                    </ListItemButton>
                  </Tooltip>
                </ListItem>
              );
            })}
          </List>
        )}
      </Box>

      {/* Modern Footer */}
      <Box 
        sx={{ 
          p: 2,
          borderTop: `1px solid ${alpha(getRoleColor(userRole), 0.12)}`,
          background: alpha(getRoleColor(userRole), 0.03),
        }}
      >
        <Box 
          sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: open ? 'space-between' : 'center',
            gap: 1,
          }}
        >
          {open && (
            <Box>
              <Typography 
                variant="caption" 
                sx={{ 
                  color: 'text.secondary',
                  fontWeight: 600,
                  display: 'block',
                }}
              >
                EasyMarket
              </Typography>
              <Typography 
                variant="caption" 
                sx={{ 
                  color: alpha(theme.palette.text.secondary, 0.6),
                  fontSize: '0.65rem',
                }}
              >
                Version 1.0.0
          </Typography>
            </Box>
          )}
          <Tooltip title={open ? "Collapse sidebar" : "Expand sidebar"} placement="right">
            <IconButton 
              size="small" 
              onClick={onToggle}
              aria-label={open ? 'Collapse dashboard navigation' : 'Expand dashboard navigation'}
              sx={{
                bgcolor: alpha(getRoleColor(userRole), 0.1),
                color: getRoleColor(userRole),
                '&:hover': {
                  bgcolor: alpha(getRoleColor(userRole), 0.2),
                  transform: 'scale(1.1)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              {open ? <ChevronLeft /> : <ChevronRight />}
          </IconButton>
          </Tooltip>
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
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '& .MuiDrawer-paper': {
          width: open ? DRAWER_WIDTH : DRAWER_WIDTH_COLLAPSED,
          boxSizing: 'border-box',
          border: 'none',
          boxShadow: theme.palette.mode === 'dark'
            ? '4px 0 24px rgba(0,0,0,0.4)'
            : '4px 0 24px rgba(0,0,0,0.08)',
          transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          overflow: 'hidden',
          top: '64px',
          height: 'calc(100vh - 64px)',
          zIndex: theme.zIndex.drawer,
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};
