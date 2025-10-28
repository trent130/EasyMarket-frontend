"use client";

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/common';
import { AdminDashboard } from '@/components/dashboards/AdminDashboard';
import { CustomerDashboard } from '@/components/dashboards/CustomerDashboard';
import { StudentDashboard } from '@/components/dashboards/StudentDashboard';
import { RouteGuard } from '@/components/RoleBasedAccess';
import { CircularProgress, Box } from '@mui/material';

export default function DashboardPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  const userRole = (user?.user_type as UserRole) || 'customer';

  // Render role-specific dashboard with route protection
  return (
    <RouteGuard path="/dashboard">
      {userRole === 'admin' && <AdminDashboard />}
      {userRole === 'customer' && <CustomerDashboard />}
      {userRole === 'student' && <StudentDashboard />}
    </RouteGuard>
  );
}
