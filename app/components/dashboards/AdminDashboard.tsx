"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Chip,
  LinearProgress
} from '@mui/material';
import {
  TrendingUp,
  People,
  ShoppingCart,
  Inventory,
  CheckCircle
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/services/api/admin';
import { AdminDashboardData } from '@/types/admin';
import { BaseDashboard, StatCard, QuickAction, DashboardSection } from './BaseDashboard';

type AdminDashboardPayload = AdminDashboardData & {
  active_users?: number;
  pending_orders?: number;
};

interface RecentActivityItem {
  id?: number;
  user?: { username?: string; email?: string } | string | number | null;
  user_name?: string;
  created_at?: string;
  status?: string;
  total_amount?: number | string;
}

interface SystemHealthData {
  database_status?: string;
  cache_status?: string;
  storage_usage?: { percentage?: number; error?: string };
  memory_usage?: { percentage?: number; error?: string };
  active_users?: number;
  system_load?: number;
  uptime?: string;
}

interface AdminStats {
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  activeUsers: number | null;
  pendingOrders: number | null;
  health: SystemHealthData | null;
  recentActivity: RecentActivityItem[];
  userChange?: number;
  revenueChange?: number;
}

const computeChange = (values: number[] | undefined): number | undefined => {
  if (!values || values.length < 14) return undefined;
  // The backend charts are ordered most-recent-first.
  const recent = values.slice(0, 7).reduce((sum, value) => sum + value, 0);
  const previous = values.slice(7, 14).reduce((sum, value) => sum + value, 0);
  if (previous === 0) return undefined;
  return ((recent - previous) / previous) * 100;
};

const formatChange = (change?: number): string | undefined => {
  if (change === undefined) return undefined;
  const sign = change >= 0 ? '+' : '';
  return `${sign}${change.toFixed(1)}% vs last week`;
};

const activityUserLabel = (activity: RecentActivityItem): string => {
  const user = activity.user;
  if (user && typeof user === 'object') {
    return user.username || user.email || activity.user_name || 'Customer';
  }
  // AdminOrderSerializer currently sends `user` as the user's UUID plus `user_name`;
  // prefer the readable name over the raw id.
  if (activity.user_name) return activity.user_name;
  if (typeof user === 'string' && user) return user;
  if (typeof user === 'number') return `User #${user}`;
  return 'Customer';
};

export const AdminDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalProducts: 0,
    activeUsers: null,
    pendingOrders: null,
    health: null,
    recentActivity: []
  });
  const router = useRouter();

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    setError(null);

    const [dashboardResult, healthResult, pendingOrdersResult] = await Promise.allSettled([
      adminApi.getDashboardData(),
      adminApi.getSystemHealth(),
      adminApi.getOrders({ status: 'pending', page: 1 })
    ]);

    if (dashboardResult.status === 'rejected') {
      console.error('Failed to fetch admin dashboard data:', dashboardResult.reason);
      setError('Could not load the admin dashboard. Check your connection and try again.');
      setLoading(false);
      return;
    }

    const adminData = dashboardResult.value as AdminDashboardPayload;
    const health: SystemHealthData | null =
      healthResult.status === 'fulfilled' ? healthResult.value : null;
    const pendingOrdersTotal: number | null =
      pendingOrdersResult.status === 'fulfilled' ? pendingOrdersResult.value.total : null;

    const activeUsers = typeof adminData.active_users === 'number'
      ? adminData.active_users
      : typeof health?.active_users === 'number' ? health.active_users : null;
    const pendingOrders = typeof adminData.pending_orders === 'number'
      ? adminData.pending_orders
      : pendingOrdersTotal;

    const revenueValues = adminData.revenue_chart?.map(entry => Number(entry.revenue) || 0);
    const userValues = adminData.user_growth_chart?.map(entry => Number(entry.users) || 0);

    setStats({
      totalUsers: adminData.total_users ?? 0,
      totalOrders: adminData.total_orders ?? 0,
      totalRevenue: Number(adminData.total_revenue) || 0,
      totalProducts: adminData.total_products ?? 0,
      activeUsers,
      pendingOrders,
      health,
      recentActivity: adminData.recent_orders?.slice(0, 5) || [],
      userChange: computeChange(userValues),
      revenueChange: computeChange(revenueValues)
    });
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const statCards: StatCard[] = useMemo(() => [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: <People sx={{ fontSize: 24 }} />,
      color: 'primary',
      change: formatChange(stats.userChange),
      changeType: stats.userChange === undefined ? 'neutral' : stats.userChange >= 0 ? 'positive' : 'negative'
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: <ShoppingCart sx={{ fontSize: 24 }} />,
      color: 'success'
    },
    {
      title: 'Total Revenue',
      value: `Ksh ${stats.totalRevenue.toLocaleString()}`,
      icon: <TrendingUp sx={{ fontSize: 24 }} />,
      color: 'secondary',
      change: formatChange(stats.revenueChange),
      changeType: stats.revenueChange === undefined ? 'neutral' : stats.revenueChange >= 0 ? 'positive' : 'negative'
    },
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: <Inventory sx={{ fontSize: 24 }} />,
      color: 'warning'
    }
  ], [stats]);

  const quickActions: QuickAction[] = [
    {
      title: 'Manage Users',
      description: 'View and manage user accounts',
      icon: <People />,
      action: () => router.push('/dashboard/users'),
      color: 'bg-primary/10 text-primary'
    },
    {
      title: 'System Reports',
      description: 'Generate system analytics reports',
      icon: <TrendingUp />,
      action: () => router.push('/dashboard/analytics'),
      color: 'bg-accent/20 text-accent-foreground'
    },
    {
      title: 'Review Orders',
      description: 'Track and manage marketplace orders',
      icon: <ShoppingCart />,
      action: () => router.push('/dashboard/orders'),
      color: 'bg-secondary text-foreground'
    }
  ];

  const sections: DashboardSection[] = [
    {
      title: 'Recent System Activity',
      items: stats.recentActivity.map(activity => ({
        id: activity.id,
        title: `Order #${activity.id}`,
        subtitle: activityUserLabel(activity),
        date: activity.created_at,
        status: activity.status,
        amount: activity.total_amount == null ? undefined : Number(activity.total_amount)
      })),
      emptyMessage: 'No recent activity',
      viewAllAction: () => router.push('/dashboard/orders'),
      viewAllLabel: 'View All'
    }
  ];

  const memoryPercentage = stats.health?.memory_usage?.percentage;
  const storagePercentage = stats.health?.storage_usage?.percentage;

  const customContent = (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 1.5, width: '100%' }}>
      <Box className="rounded-2xl border border-border bg-card" sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom className="font-display" sx={{ display: 'flex', alignItems: 'center' }}>
          <CheckCircle sx={{ mr: 2, color: 'success.main' }} />
          System Health
        </Typography>
        {stats.health ? (
          <>
            <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Active Users (24h)</Typography>
                <Chip
                  label={stats.activeUsers ?? 'N/A'}
                  size="small"
                  color="success"
                />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Pending Orders</Typography>
                <Chip
                  label={stats.pendingOrders ?? 'N/A'}
                  size="small"
                  color={stats.pendingOrders && stats.pendingOrders > 10 ? "warning" : "default"}
                />
              </Box>
            </Box>
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="body2">Memory Usage</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {typeof memoryPercentage === 'number' ? `${memoryPercentage.toFixed(0)}%` : 'N/A'}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={memoryPercentage ?? 0}
                color={memoryPercentage && memoryPercentage > 80 ? 'error' : 'primary'}
                sx={{ height: 8, borderRadius: 1 }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, mt: 2 }}>
                <Typography variant="body2">Storage Usage</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {typeof storagePercentage === 'number' ? `${storagePercentage.toFixed(0)}%` : 'N/A'}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={storagePercentage ?? 0}
                color={storagePercentage && storagePercentage > 80 ? 'error' : 'primary'}
                sx={{ height: 8, borderRadius: 1 }}
              />
            </Box>
          </>
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            System health is unavailable right now.
          </Typography>
        )}
      </Box>

      {/* System Status */}
      <Box className="rounded-2xl border border-border bg-card" sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom className="font-display" sx={{ display: 'flex', alignItems: 'center' }}>
          <TrendingUp sx={{ mr: 2, color: 'primary.main' }} />
          System Status
        </Typography>
        <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2">Database Status</Typography>
            <Chip
              label={stats.health?.database_status ?? 'Unavailable'}
              size="small"
              color={stats.health?.database_status === 'healthy' ? 'success' : 'default'}
            />
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2">Cache Status</Typography>
            <Chip
              label={stats.health?.cache_status ?? 'Unavailable'}
              size="small"
              color={stats.health?.cache_status === 'healthy' ? 'success' : 'default'}
            />
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2">System Load</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {typeof stats.health?.system_load === 'number' ? stats.health.system_load.toFixed(2) : 'N/A'}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2">Uptime</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {stats.health?.uptime || 'N/A'}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <BaseDashboard
      title="Admin Dashboard"
      subtitle="System overview and management tools"
      icon={<People sx={{ color: 'primary.main' }} />}
      loading={loading}
      error={error}
      onRetry={fetchAdminData}
      statCards={statCards}
      quickActions={quickActions}
      sections={sections}
      customContent={customContent}
    />
  );
};
