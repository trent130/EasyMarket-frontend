"use client";

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,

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
import { adminApi } from '@/services/api/admin';
import { analyticsApi } from '@/services/api/analyticsApi';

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

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: <People className="text-primary" />,
      color: 'bg-blue-50',
      change: '+12%'
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: <ShoppingCart className="text-green-600" />,
      color: 'bg-green-50',
      change: '+8%'
    },
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue.toFixed(2)}`,
      icon: <TrendingUp className="text-purple-600" />,
      color: 'bg-purple-50',
      change: '+15%'
    },
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: <Inventory className="text-orange-600" />,
      color: 'bg-orange-50',
      change: '+5%'
    }
  ];

  return (
    <Box>
      <div className="mb-6">
        <Typography variant="h4" gutterBottom className="flex items-center text-foreground font-bold">
          <People className="mr-3 text-primary" />
          Admin Dashboard
        </Typography>
        <Typography variant="body1" className="text-muted-foreground">
          System overview and management tools
        </Typography>
      </div>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Statistics Cards */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          {statCards.map((card, index) => (
            <Box key={index} sx={{ flex: '1 1 calc(25% - 18px)', minWidth: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' } }}>
              <Card className="h-full">
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <Typography color="textSecondary" variant="body2">
                        {card.title}
                      </Typography>
                      <Typography variant="h5" className="font-bold">
                        {card.value}
                      </Typography>
                      <Typography variant="body2" className="text-green-600">
                        {card.change} from last month
                      </Typography>
                    </div>
                    <div className={`p-3 rounded-full ${card.color}`}>
                      {card.icon}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Box>
          ))}
        </Box>

        {/* System Health */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          <Box sx={{ flex: '1 1 calc(50% - 12px)', minWidth: { xs: '100%', md: 'calc(50% - 12px)' } }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom className="flex items-center">
                <CheckCircle className="mr-2 text-green-600" />
                System Health
              </Typography>
              <Box className="mt-4">
                <div className="flex justify-between items-center mb-2">
                  <Typography variant="body2">Overall Health</Typography>
                  <Typography variant="body2" className="font-semibold">
                    {stats.systemHealth}%
                  </Typography>
                </div>
                <LinearProgress 
                  variant="determinate" 
                  value={stats.systemHealth} 
                  className="h-2 rounded"
                />
              </Box>
              <Box className="mt-4 space-y-2">
                <div className="flex justify-between">
                  <Typography variant="body2">Active Users</Typography>
                  <Chip label={stats.activeUsers} size="small" color="success" />
                </div>
                <div className="flex justify-between">
                  <Typography variant="body2">Pending Orders</Typography>
                  <Chip 
                    label={stats.pendingOrders} 
                    size="small" 
                    color={stats.pendingOrders > 10 ? "warning" : "default"} 
                  />
                </div>
              </Box>
            </CardContent>
          </Card>
          </Box>

          {/* Quick Actions */}
          <Box sx={{ flex: '1 1 calc(50% - 12px)', minWidth: { xs: '100%', md: 'calc(50% - 12px)' } }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Actions
                </Typography>
                <div className="space-y-2">
                  <button className="w-full p-3 text-left border rounded-lg hover:bg-gray-50 transition-colors">
                    <Typography variant="body2" className="font-medium">
                      Manage Users
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      View and manage user accounts
                    </Typography>
                  </button>
                  <button className="w-full p-3 text-left border rounded-lg hover:bg-gray-50 transition-colors">
                    <Typography variant="body2" className="font-medium">
                      System Reports
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Generate system analytics reports
                    </Typography>
                  </button>
                  <button className="w-full p-3 text-left border rounded-lg hover:bg-gray-50 transition-colors">
                    <Typography variant="body2" className="font-medium">
                      Security Logs
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Review security events and logs
                    </Typography>
                  </button>
                </div>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Recent Activity */}
        <Box>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent System Activity
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Order ID</TableCell>
                      <TableCell>User</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Amount</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {stats.recentActivity.map((activity, index) => (
                      <TableRow key={index}>
                        <TableCell>#{activity.id || index}</TableCell>
                        <TableCell>{activity.user?.username || 'Unknown'}</TableCell>
                        <TableCell>
                          {activity.created_at 
                            ? new Date(activity.created_at).toLocaleDateString()
                            : 'N/A'
                          }
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={activity.status || 'pending'} 
                            size="small"
                            color={activity.status === 'completed' ? 'success' : 'default'}
                          />
                        </TableCell>
                        <TableCell>${activity.total_amount?.toFixed(2) || '0.00'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
};
