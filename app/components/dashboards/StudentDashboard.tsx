"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Typography,
  Avatar
} from '@mui/material';
import {
  School,
  BookOnline,
  Store,
  ShoppingCart,
  CalendarToday
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ordersApiService from '@/services/api/orders';
import { productsApiService } from '@/services/api/products';
import { BaseDashboard, StatCard, QuickAction, DashboardSection } from './BaseDashboard';

interface StudentOrder {
  id?: number;
  total_amount?: number | string;
  status?: string;
  created_at?: string;
  items?: Array<{ product_name?: string }>;
}

interface StudentListing {
  id?: number;
  title?: string;
  price?: number;
  isActive?: boolean;
  createdAt?: string;
  imageUrl?: string;
}

interface StudentStats {
  totalOrders: number;
  totalSpent: number;
  activeListings: number;
  totalListings: number;
  recentOrders: StudentOrder[];
  recentListings: StudentListing[];
}

const MAX_ORDER_PAGES = 20;
const ORDERS_PER_PAGE = 100;

const fetchAllOrders = async () => {
  const firstPage = await ordersApiService.getOrders({ page: 1, per_page: ORDERS_PER_PAGE });
  const orders = [...firstPage.data];
  const lastPage = Math.min(firstPage.meta.last_page, MAX_ORDER_PAGES);

  for (let page = 2; page <= lastPage; page += 1) {
    const nextPage = await ordersApiService.getOrders({ page, per_page: ORDERS_PER_PAGE });
    orders.push(...nextPage.data);
  }

  return { orders, total: firstPage.meta.total };
};

export const StudentDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [fatalError, setFatalError] = useState<string | null>(null);
  const [partialErrors, setPartialErrors] = useState<string[]>([]);
  const [stats, setStats] = useState<StudentStats>({
    totalOrders: 0,
    totalSpent: 0,
    activeListings: 0,
    totalListings: 0,
    recentOrders: [],
    recentListings: []
  });
  const router = useRouter();
  const { user } = useAuth();

  const fetchStudentData = useCallback(async () => {
    setLoading(true);
    setFatalError(null);
    setPartialErrors([]);

    const [ordersResult, productsResult] = await Promise.allSettled([
      fetchAllOrders(),
      productsApiService.getMyProducts({ page: 1 })
    ]);

    const errors: string[] = [];
    if (ordersResult.status === 'rejected') {
      console.error('Failed to fetch student orders:', ordersResult.reason);
      errors.push('Your orders could not be loaded.');
    }
    if (productsResult.status === 'rejected') {
      console.error('Failed to fetch student listings:', productsResult.reason);
      errors.push('Your listings could not be loaded.');
    }

    if (ordersResult.status === 'rejected' && productsResult.status === 'rejected') {
      setFatalError('Could not load your dashboard. Check your connection and try again.');
      setLoading(false);
      return;
    }

    const orders = ordersResult.status === 'fulfilled' ? ordersResult.value : null;
    const listings = productsResult.status === 'fulfilled'
      ? (Array.isArray(productsResult.value) ? productsResult.value : [])
      : [];

    const totalSpent = orders?.orders.reduce(
      (sum, order) => sum + Number(order.total_amount || 0),
      0
    ) ?? 0;

    setStats({
      totalOrders: orders?.total ?? 0,
      totalSpent,
      activeListings: listings.filter(listing => listing.isActive).length,
      totalListings: listings.length,
      recentOrders: orders?.orders.slice(0, 3) ?? [],
      recentListings: listings.slice(0, 3)
    });
    setPartialErrors(errors);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchStudentData();
  }, [fetchStudentData]);

  const statCards: StatCard[] = useMemo(() => [
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: <ShoppingCart sx={{ fontSize: 24 }} />,
      color: 'primary.light'
    },
    {
      title: 'Total Spent',
      value: `Ksh ${stats.totalSpent.toLocaleString()}`,
      icon: <BookOnline sx={{ fontSize: 24 }} />,
      color: 'success.light'
    },
    {
      title: 'Active Listings',
      value: stats.activeListings,
      icon: <Store sx={{ fontSize: 24 }} />,
      color: 'secondary.light'
    },
    {
      title: 'Total Listings',
      value: stats.totalListings,
      icon: <Store sx={{ fontSize: 24 }} />,
      color: 'warning.light'
    }
  ], [stats]);

  const quickActions: QuickAction[] = [
    {
      title: 'Find Textbooks',
      description: 'Browse course materials',
      icon: <BookOnline />,
      action: () => router.push('/dashboard/textbooks'),
      color: 'bg-primary/10 text-primary'
    },
    {
      title: 'Sell Textbooks',
      description: 'List your used books',
      icon: <Store />,
      action: () => router.push('/dashboard/my-product'),
      color: 'bg-secondary text-foreground'
    },
    {
      title: 'View Orders',
      description: 'Track your purchases',
      icon: <ShoppingCart />,
      action: () => router.push('/dashboard/orders'),
      color: 'bg-accent/20 text-accent-foreground'
    },
    {
      title: 'Academic Calendar',
      description: 'Important dates',
      icon: <CalendarToday />,
      action: () => router.push('/dashboard/calendar'),
      color: 'bg-muted text-foreground'
    }
  ];

  const sections: DashboardSection[] = [
    {
      title: 'Recent Orders',
      items: stats.recentOrders.map(order => ({
        id: order.id,
        title: `Order #${order.id}`,
        subtitle: order.items?.[0]?.product_name || 'Multiple items',
        date: order.created_at,
        status: order.status,
        amount: Number(order.total_amount)
      })),
      emptyMessage: 'No orders yet. Start shopping for textbooks!',
      viewAllAction: () => router.push('/dashboard/orders'),
      viewAllLabel: 'View All'
    },
    {
      title: 'My Recent Listings',
      items: stats.recentListings.map(listing => ({
        id: listing.id,
        title: listing.title,
        subtitle: `Ksh ${Number(listing.price ?? 0).toLocaleString()}`,
        date: listing.createdAt,
        status: listing.isActive ? 'active' : 'inactive',
        imageUrl: listing.imageUrl
      })),
      emptyMessage: 'No listings yet. Start selling!',
      viewAllAction: () => router.push('/dashboard/my-product'),
      viewAllLabel: 'View All'
    }
  ];

  const userInfoContent = (
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <Avatar sx={{ mr: 2, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
        {user?.first_name?.charAt(0) || user?.username?.charAt(0) || 'S'}
      </Avatar>
      <Box>
        <Typography variant="h6">
          {user?.first_name || user?.username}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {user?.email}
        </Typography>
      </Box>
    </Box>
  );

  const partialErrorContent = partialErrors.length > 0 ? (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {partialErrors.map(message => (
        <Alert key={message} severity="warning">
          {message}
        </Alert>
      ))}
    </Box>
  ) : undefined;

  return (
    <BaseDashboard
      title="Student Dashboard"
      subtitle={`Welcome back, ${user?.first_name || user?.username}! Here's your marketplace overview`}
      icon={<School sx={{ mr: 2, color: 'primary.main' }} />}
      loading={loading}
      error={fatalError}
      onRetry={fetchStudentData}
      statCards={statCards}
      quickActions={quickActions}
      sections={sections}
      customContent={partialErrorContent}
      showUserInfo={true}
      userInfoContent={userInfoContent}
    />
  );
};
