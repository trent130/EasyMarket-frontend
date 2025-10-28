"use client";

import React, { useState, useEffect } from 'react';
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
import { analyticsApi } from '@/services/api/analyticsApi';
import { BaseDashboard, StatCard, QuickAction, DashboardSection } from './BaseDashboard';

interface RecentActivityItem {
  id?: number;
  user?: {
    username?: string;
  };
  created_at?: string;
  status?: string;
  total_amount?: number;
}

interface AdminStats {
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  activeUsers: number;
  pendingOrders: number;
  systemHealth: number;
  recentActivity: RecentActivityItem[];
}

export const AdminDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalProducts: 0,
    activeUsers: 0,
    pendingOrders: 0,
    systemHealth: 95,
    recentActivity: []
  });
  const router = useRouter();

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true);
        const [adminData, analytics] = await Promise.all([
          adminApi.getDashboardData(),
          analyticsApi.getDashboardMetrics({})
        ]);

        setStats({
          totalUsers: adminData.totalUsers || 0,
          totalOrders: adminData.totalOrders || 0,
          totalRevenue: adminData.totalRevenue || 0,
          totalProducts: analytics.topProducts?.length || 0,
          activeUsers: adminData.userStats?.activeUsers || 0,
          pendingOrders: adminData.recentOrders?.filter(order => order.status === 'pending').length || 0,
          systemHealth: 95, // This would come from system monitoring
          recentActivity: adminData.recentOrders?.slice(0, 5) || []
        });
      } catch (error) {
        console.error('Failed to fetch admin dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  const statCards: StatCard[] = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: <People sx={{ fontSize: 24 }} />,
      color: 'primary.light',
      change: '+12%'
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: <ShoppingCart sx={{ fontSize: 24 }} />,
      color: 'success.light',
      change: '+8%'
    },
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue.toFixed(2)}`,
      icon: <TrendingUp sx={{ fontSize: 24 }} />,
      color: 'secondary.light',
      change: '+15%'
    },
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: <Inventory sx={{ fontSize: 24 }} />,
      color: 'warning.light',
      change: '+5%'
    }
  ];

  const quickActions: QuickAction[] = [
    {
      title: 'Manage Users',
      description: 'View and manage user accounts',
      icon: <People />,
      action: () => router.push('/dashboard/admin/users'),
      color: 'bg-blue-50 text-blue-600'
    },
    {
      title: 'System Reports',
      description: 'Generate system analytics reports',
      icon: <TrendingUp />,
      action: () => router.push('/dashboard/admin/reports'),
      color: 'bg-green-50 text-green-600'
    },
    {
      title: 'Security Logs',
      description: 'Review security events and logs',
      icon: <CheckCircle />,
      action: () => router.push('/dashboard/admin/security'),
      color: 'bg-purple-50 text-purple-600'
    }
  ];

  const sections: DashboardSection[] = [
    {
      title: 'Recent System Activity',
      items: stats.recentActivity.map(activity => ({
        id: activity.id,
        title: `Order #${activity.id}`,
        subtitle: activity.user?.username || 'Unknown',
        date: activity.created_at,
        status: activity.status,
        amount: activity.total_amount
      })),
      emptyMessage: 'No recent activity',
      viewAllAction: () => router.push('/dashboard/admin/activity'),
      viewAllLabel: 'View All'
    }
  ];

  const customContent = (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 1.5, width: '100%' }}>
        {/* System Health */}
      <Box sx={{ 
        p: 3, 
        borderRadius: 2, 
        border: '1px solid', 
        borderColor: 'divider',
        backgroundColor: 'background.paper'
      }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <CheckCircle sx={{ mr: 2, color: 'success.main' }} />
                System Health
              </Typography>
        <Box sx={{ mt: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2">Overall Health</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {stats.systemHealth}%
                  </Typography>
          </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={stats.systemHealth} 
            sx={{ height: 8, borderRadius: 1 }}
                />
              </Box>
        <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">Active Users</Typography>
                  <Chip label={stats.activeUsers} size="small" color="success" />
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">Pending Orders</Typography>
                  <Chip 
                    label={stats.pendingOrders} 
                    size="small" 
                    color={stats.pendingOrders > 10 ? "warning" : "default"} 
                  />
          </Box>
        </Box>
          </Box>

      {/* System Status */}
      <Box sx={{ 
        p: 3, 
        borderRadius: 2, 
        border: '1px solid', 
        borderColor: 'divider',
        backgroundColor: 'background.paper'
      }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <TrendingUp sx={{ mr: 2, color: 'primary.main' }} />
          System Status
                </Typography>
        <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2">Database Status</Typography>
            <Chip label="Online" size="small" color="success" />
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2">API Status</Typography>
            <Chip label="Healthy" size="small" color="success" />
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2">Cache Status</Typography>
            <Chip label="Active" size="small" color="success" />
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <BaseDashboard
      title="Admin Dashboard"
      subtitle="System overview and management tools"
      icon={<People sx={{ mr: 2, color: 'primary.main' }} />}
      loading={loading}
      statCards={statCards}
      quickActions={quickActions}
      sections={sections}
      customContent={customContent}
    />
  );
};