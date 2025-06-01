"use client";

import React, { useState } from 'react';
import {
  Button,
  Menu,
  MenuItem,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography
} from '@mui/material';
import {
  SwapHoriz,
  AdminPanelSettings,
  School,
  Store,
  Warning
} from '@mui/icons-material';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/common';

interface RoleSwitcherProps {
  className?: string;
  variant?: 'button' | 'chip';
}

/**
 * Development component for testing role-based features
 * Should be removed or disabled in production
 */
export const RoleSwitcher: React.FC<RoleSwitcherProps> = ({ 
  className = '', 
  variant = 'button' 
}) => {
  const { user, updateUser } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    targetRole: UserRole | null;
  }>({ open: false, targetRole: null });

  const currentRole = (user?.role as UserRole) || 'customer';

  const roles: { value: UserRole; label: string; icon: React.ReactNode; color: string }[] = [
    {
      value: 'admin',
      label: 'Administrator',
      icon: <AdminPanelSettings className="w-4 h-4" />,
      color: 'bg-red-100 text-red-700'
    },
    {
      value: 'customer',
      label: 'Customer',
      icon: <Store className="w-4 h-4" />,
      color: 'bg-green-100 text-green-700'
    },
    {
      value: 'student',
      label: 'Student',
      icon: <School className="w-4 h-4" />,
      color: 'bg-blue-100 text-blue-700'
    }
  ];

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleRoleSelect = (role: UserRole) => {
    if (role === currentRole) {
      handleMenuClose();
      return;
    }

    setConfirmDialog({ open: true, targetRole: role });
    handleMenuClose();
  };

  const handleRoleSwitch = async () => {
    if (!confirmDialog.targetRole || !user) return;

    try {
      // Update user role in context
      const updatedUser = {
        ...user,
        role: confirmDialog.targetRole,
        // Add role-specific fields for testing
        ...(confirmDialog.targetRole === 'student' && {
          studentId: 'STU001',
          course: 'Computer Science',
          year: 3
        }),
        ...(confirmDialog.targetRole === 'admin' && {
          department: 'IT Administration',
          permissions: ['user_management', 'system_settings', 'analytics']
        })
      };

      updateUser(updatedUser);
      
      // Refresh the page to apply new role-based navigation
      window.location.reload();
    } catch (error) {
      console.error('Failed to switch role:', error);
    } finally {
      setConfirmDialog({ open: false, targetRole: null });
    }
  };

  const getCurrentRoleInfo = () => {
    return roles.find(role => role.value === currentRole) || roles[1]; // Default to customer
  };

  const currentRoleInfo = getCurrentRoleInfo();

  // Only show in development environment
  if (process.env.NODE_ENV === 'production') {
    return null;
  }

  if (variant === 'chip') {
    return (
      <>
        <Chip
          icon={currentRoleInfo?.icon as React.ReactElement}
          label={`${currentRoleInfo?.label} (Dev)`}
          onClick={handleMenuOpen}
          className={`${currentRoleInfo?.color} cursor-pointer ${className}`}
          size="small"
        />
        
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        >
          {roles.map((role) => (
            <MenuItem
              key={role.value}
              onClick={() => handleRoleSelect(role.value)}
              selected={role.value === currentRole}
              className="flex items-center space-x-2"
            >
              {role.icon}
              <span>{role.label}</span>
              {role.value === currentRole && (
                <Chip label="Current" size="small" color="primary" />
              )}
            </MenuItem>
          ))}
        </Menu>
      </>
    );
  }

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        startIcon={<SwapHoriz />}
        onClick={handleMenuOpen}
        className={`${className} border-orange-300 text-orange-700 hover:bg-orange-50`}
      >
        Switch Role ({currentRoleInfo?.label})
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <MenuItem disabled className="text-xs text-gray-500 font-medium">
          Development Mode Only
        </MenuItem>
        {roles.map((role) => (
          <MenuItem
            key={role.value}
            onClick={() => handleRoleSelect(role.value)}
            selected={role.value === currentRole}
            className="flex items-center space-x-2"
          >
            {role.icon}
            <span>{role.label}</span>
            {role.value === currentRole && (
              <Chip label="Current" size="small" color="primary" />
            )}
          </MenuItem>
        ))}
      </Menu>

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmDialog.open}
        onClose={() => setConfirmDialog({ open: false, targetRole: null })}
      >
        <DialogTitle className="flex items-center">
          <Warning className="mr-2 text-orange-500" />
          Switch User Role
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" className="mb-2">
            Are you sure you want to switch to{' '}
            <strong>
              {roles.find(r => r.value === confirmDialog.targetRole)?.label}
            </strong>{' '}
            role?
          </Typography>
          <Typography variant="body2" color="textSecondary">
            This will change your dashboard view and available features. The page will reload to apply changes.
          </Typography>
          <div className="mt-4 p-3 bg-orange-50 rounded-lg">
            <Typography variant="caption" className="text-orange-700 flex items-center">
              <Warning className="w-4 h-4 mr-1" />
              Development Feature: This role switcher is only available in development mode.
            </Typography>
          </div>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setConfirmDialog({ open: false, targetRole: null })}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleRoleSwitch}
            variant="contained"
            color="primary"
          >
            Switch Role
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
