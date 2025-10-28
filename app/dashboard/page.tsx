"use client";

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/common';
import { AdminDashboard } from '@/components/dashboards/AdminDashboard';
import { CustomerDashboard } from '@/components/dashboards/CustomerDashboard';
import { StudentDashboard } from '@/components/dashboards/StudentDashboard';
import { RouteGuard } from '@/components/RoleBasedAccess';
import { CircularProgress, Box, Typography } from '@mui/material';

export default function DashboardPage() {
  const { user, loading, refreshUserData } = useAuth();

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  const userRole = (user?.user_type as UserRole) || 'customer';

  // Debug function to force refresh user data
  const handleForceRefresh = async () => {
    try {
      console.log('Force refreshing user data...');
      await refreshUserData(true);
      console.log('User data refreshed:', user);
    } catch (error) {
      console.error('Failed to refresh user data:', error);
    }
  };

  // Render role-specific dashboard with route protection
  return (
    <RouteGuard path="/dashboard">
      {/* Debug button - remove this after testing */}
      <Box sx={{ mb: 2, p: 2, bgcolor: 'warning.light', borderRadius: 1 }}>
        <Typography variant="body2" sx={{ mb: 1 }}>
          Debug Info: Current user type: {user?.user_type || 'unknown'} | Username: {user?.username || 'unknown'}
        </Typography>
        <button 
          onClick={handleForceRefresh}
          style={{ 
            padding: '8px 16px', 
            backgroundColor: '#1976d2', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Force Refresh User Data
        </button>
      </Box>
      
      {userRole === 'admin' && <AdminDashboard />}
      {userRole === 'customer' && <CustomerDashboard />}
      {userRole === 'student' && <StudentDashboard />}
    </RouteGuard>
  );
}
