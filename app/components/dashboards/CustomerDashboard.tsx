"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Box } from '@mui/material';
import { ShoppingCart, Heart, Store, TrendingUp, Eye } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { marketplaceApiService } from '@/services/api/marketplace';
import type { WishlistItem } from '@/types/api';
import { BaseDashboard, StatCard, QuickAction, DashboardSection } from './BaseDashboard';
import { fetchAllOrders } from './orderTotals';

interface CustomerStats {
  totalOrders: number;
  totalSpent: number;
  wishlistItems: number;
  recentOrders: Array<{
    id?: number;
    total_amount?: number | string;
    status?: string;
    created_at?: string;
    items?: Array<{ product_name?: string }>;
  }>;
  savedItems: WishlistItem[];
}

export const CustomerDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [fatalError, setFatalError] = useState<string | null>(null);
  const [partialErrors, setPartialErrors] = useState<string[]>([]);
  const [stats, setStats] = useState<CustomerStats>({
    totalOrders: 0,
    totalSpent: 0,
    wishlistItems: 0,
    recentOrders: [],
    savedItems: []
  });
  const router = useRouter();

  const fetchCustomerData = useCallback(async () => {
    setLoading(true);
    setFatalError(null);
    setPartialErrors([]);

    const [ordersResult, wishlistResult] = await Promise.allSettled([
      fetchAllOrders(),
      marketplaceApiService.getWishlist()
    ]);

    const errors: string[] = [];
    if (ordersResult.status === 'rejected') {
      console.error('Failed to fetch customer orders:', ordersResult.reason);
      errors.push('Your orders could not be loaded.');
    }
    if (wishlistResult.status === 'rejected') {
      console.error('Failed to fetch wishlist:', wishlistResult.reason);
      errors.push('Your wishlist could not be loaded.');
    }

    if (ordersResult.status === 'rejected' && wishlistResult.status === 'rejected') {
      setFatalError('Could not load your dashboard. Check your connection and try again.');
      setLoading(false);
      return;
    }

    const orders = ordersResult.status === 'fulfilled' ? ordersResult.value : null;
    const wishlist = wishlistResult.status === 'fulfilled' ? wishlistResult.value : [];

    const totalSpent = orders?.orders.reduce(
      (sum, order) => sum + Number(order.total_amount || 0),
      0
    ) ?? 0;

    setStats({
      totalOrders: orders?.total ?? 0,
      totalSpent,
      wishlistItems: Array.isArray(wishlist) ? wishlist.length : 0,
      recentOrders: orders?.orders.slice(0, 3) ?? [],
      savedItems: Array.isArray(wishlist) ? wishlist.slice(0, 3) : []
    });
    setPartialErrors(errors);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchCustomerData();
  }, [fetchCustomerData]);

  const statCards: StatCard[] = useMemo(() => [
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: <ShoppingCart size={24} />,
      color: 'primary'
    },
    {
      title: 'Total Spent',
      value: `Ksh ${stats.totalSpent.toLocaleString()}`,
      icon: <TrendingUp size={24} />,
      color: 'success'
    },
    {
      title: 'Wishlist Items',
      value: stats.wishlistItems,
      icon: <Heart size={24} />,
      color: 'error'
    }
  ], [stats]);

  const quickActions: QuickAction[] = [
    {
      title: 'Browse Products',
      description: 'Discover new items',
      icon: <ShoppingCart />,
      action: () => router.push('/product'),
      color: 'bg-primary/10 text-primary'
    },
    {
      title: 'Saved Items',
      description: 'Review your wishlist',
      icon: <Heart />,
      action: () => router.push('/wishlist'),
      color: 'bg-accent/20 text-accent-foreground'
    },
    {
      title: 'View Orders',
      description: 'Track your purchases',
      icon: <Eye />,
      action: () => router.push('/dashboard/orders'),
      color: 'bg-secondary text-foreground'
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
        amount: order.total_amount == null ? undefined : Number(order.total_amount)
      })),
      emptyMessage: 'No orders yet. Start shopping!',
      viewAllAction: () => router.push('/dashboard/orders'),
      viewAllLabel: 'View All'
    },
    {
      title: 'Saved Items',
      items: stats.savedItems.map(item => ({
        id: item.id,
        title: item.product?.title,
        subtitle: `Ksh ${Number(item.product?.price ?? 0).toLocaleString()}`,
        date: item.added_at,
        imageUrl: item.product?.imageUrl
      })),
      emptyMessage: 'No saved items yet. Browse products and save what you like.',
      viewAllAction: () => router.push('/wishlist'),
      viewAllLabel: 'View All'
    }
  ];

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
      title="My Dashboard"
      subtitle="Welcome back! Here's your marketplace overview"
      icon={<Store className="mr-2 text-primary" />}
      loading={loading}
      error={fatalError}
      onRetry={fetchCustomerData}
      statCards={statCards}
      quickActions={quickActions}
      sections={sections}
      customContent={partialErrorContent}
    />
  );
};
