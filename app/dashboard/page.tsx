"use client";

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingState } from '@/components/LoadingState';
import { AdminDashboard } from '@/components/dashboards/AdminDashboard';
import { CustomerDashboard } from '@/components/dashboards/CustomerDashboard';
import { StudentDashboard } from '@/components/dashboards/StudentDashboard';
import { effectiveRole } from '@/utils/roles';

export default function DashboardPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <LoadingState
        variant="skeleton"
        count={6}
        className="min-h-[400px] flex-col gap-3"
        aria-label="Loading dashboard"
      />
    );
  }

  const userRole = effectiveRole(user);

  // Render role-specific dashboard
  return (
    <>
      {userRole === 'admin' && <AdminDashboard />}
      {userRole === 'customer' && <CustomerDashboard />}
      {userRole === 'student' && <StudentDashboard />}
    </>
  );
}
