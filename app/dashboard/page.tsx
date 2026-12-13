"use client";

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/common';
import { AdminDashboard } from '@/components/dashboards/AdminDashboard';
import { CustomerDashboard } from '@/components/dashboards/CustomerDashboard';
import { StudentDashboard } from '@/components/dashboards/StudentDashboard';

export default function DashboardPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[100dvh]">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-muted border-t-primary" />
      </div>
    );
  }

  const userRole = (user?.user_type as UserRole) || 'customer';

  // Render role-specific dashboard
  return (
    <>
      {userRole === 'admin' && <AdminDashboard />}
      {userRole === 'customer' && <CustomerDashboard />}
      {userRole === 'student' && <StudentDashboard />}
    </>
  );
}
