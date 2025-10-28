"use client";

import React, { useState, useEffect } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Notifications,
  AccountCircle,
  Logout,
  Home,
  ShoppingCart,
  Favorite,
} from '@mui/icons-material';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { ModernSidebar } from './layout/ModernSidebar';
import ProtectedRoute from './ProtectedRoute';

const DRAWER_WIDTH = 280;
const DRAWER_WIDTH_COLLAPSED = 64;

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);

  // Close sidebar on mobile when route changes
  useEffect(() => {
    if (isMobile) {
    setSidebarOpen(false);
    }
  }, [pathname, isMobile]);

  // Adjust sidebar state based on screen size
  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  const handleSidebarToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };


  return (
    <ProtectedRoute>
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        {/* Top App Bar - Full Width */}
          <AppBar
            position="fixed"
            sx={{
            width: '100%',
              backgroundColor: 'background.paper',
              color: 'text.primary',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              borderBottom: 1,
              borderColor: 'divider',
            zIndex: theme.zIndex.drawer + 1,
            }}
          >
            <Toolbar sx={{ px: { xs: 2, md: 3 } }}>
              {/* Sidebar Toggle Button - Always Visible */}
              <IconButton
                color="inherit"
                aria-label="toggle sidebar"
                edge="start"
                onClick={handleSidebarToggle}
                sx={{ mr: 2 }}
              >
                <MenuIcon />
              </IconButton>

              {/* Logo/Brand */}
              <Box sx={{ flexGrow: 1 }}>
                <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main' }}>
                    EasyMarket
                  </Typography>
                </Link>
              </Box>

              {/* Navigation Links */}
              <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1, mr: 2 }}>
                <IconButton
                  color="inherit"
                  component={Link}
                  href="/"
                  sx={{
                    backgroundColor: 'action.hover',
                    '&:hover': {
                      backgroundColor: 'action.selected',
                    },
                  }}
                  title="Home"
                >
                  <Home />
                </IconButton>
                
                <IconButton
                  color="inherit"
                  component={Link}
                  href="/product"
                  sx={{
                    backgroundColor: 'action.hover',
                    '&:hover': {
                      backgroundColor: 'action.selected',
                    },
                  }}
                  title="Products"
                >
                  <ShoppingCart />
                </IconButton>
                
                <IconButton
                  color="inherit"
                  component={Link}
                  href="/wishlist"
                  sx={{
                    backgroundColor: 'action.hover',
                    '&:hover': {
                      backgroundColor: 'action.selected',
                    },
                  }}
                  title="Wishlist"
                >
                  <Favorite />
                </IconButton>
              </Box>

              {/* Right Side Actions */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {/* Cart */}
                <IconButton
                  color="inherit"
                  component={Link}
                  href="/cart"
                  sx={{
                    backgroundColor: 'action.hover',
                    '&:hover': {
                      backgroundColor: 'action.selected',
                    },
                  }}
                  title="Shopping Cart"
                >
                  <ShoppingCart />
                </IconButton>

                {/* Notifications */}
                <IconButton
                  color="inherit"
                  sx={{
                    backgroundColor: 'action.hover',
                    '&:hover': {
                      backgroundColor: 'action.selected',
                    },
                  }}
                >
                  <Notifications />
                </IconButton>

                {/* User Menu */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 2 }}>
                  <Typography
                    variant="body2"
                    sx={{
                      display: { xs: 'none', sm: 'block' },
                      color: 'text.secondary',
                    }}
                  >
                    {user?.first_name || user?.username || 'User'}
                  </Typography>
                  
                  <IconButton
                    color="inherit"
                    component={Link}
              href="/dashboard/user/profile"
                    sx={{
                      backgroundColor: 'action.hover',
                      '&:hover': {
                        backgroundColor: 'action.selected',
                      },
                    }}
                  >
                    <AccountCircle />
                  </IconButton>

                  <IconButton
                    color="inherit"
                    onClick={handleLogout}
                    sx={{
                      backgroundColor: 'error.light',
                      color: 'error.contrastText',
                      '&:hover': {
                        backgroundColor: 'error.main',
                      },
                    }}
                  >
                    <Logout fontSize="small" />
                  </IconButton>
                </Box>
              </Box>
            </Toolbar>
          </AppBar>

        {/* Sidebar - Below AppBar */}
        <ModernSidebar open={sidebarOpen} onToggle={handleSidebarToggle} />

        {/* Main Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            ml: { md: sidebarOpen ? `${DRAWER_WIDTH}px` : `${DRAWER_WIDTH_COLLAPSED}px` },
            mt: '64px', // Height of AppBar
            transition: 'all 0.3s ease-in-out',
            backgroundColor: 'background.default',
            minHeight: 'calc(100vh - 64px)',
            overflow: 'hidden',
            width: { md: sidebarOpen ? `calc(100vw - ${DRAWER_WIDTH}px)` : `calc(100vw - ${DRAWER_WIDTH_COLLAPSED}px)` },
          }}
        >
          {/* Page Content */}
          <Box
            sx={{
              p: { xs: 1, md: 1.5 },
              width: '100%',
              maxWidth: '100%',
            }}
          >
            {children}
          </Box>
        </Box>
      </Box>
    </ProtectedRoute>
  );
};

export default DashboardLayout;