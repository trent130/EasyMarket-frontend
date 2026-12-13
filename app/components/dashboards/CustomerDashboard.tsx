"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Box } from '@mui/material';
import { ShoppingCart, Heart, Store, TrendingUp, Plus, Eye } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { productsApiService } from '@/services/api/products';
import { marketplaceApiService } from '@/services/api/marketplace';
import { BaseDashboard, StatCard, QuickAction, DashboardSection } from './BaseDashboard';
import { fetchAllOrders } from './orderTotals';

interface CustomerStats {
  totalOrders: number;
  totalSpent: number;
  activeListings: number;
  wishlistItems: number;
  recentOrders: Array<{
    id?: number;
    total_amount?: number | string;
    status?: string;
    created_at?: string;
    items?: Array<{ product_name?: string }>;
  }>;
  recentListings: Array<{
    id?: number;
    title?: string;
    price?: number;
    isActive?: boolean;
    createdAt?: string;
    imageUrl?: string;
  }>;
}

export const CustomerDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [fatalError, setFatalError] = useState<string | null>(null);
  const [partialErrors, setPartialErrors] = useState<string[]>([]);
  const [stats, setStats] = useState<CustomerStats>({
    totalOrders: 0,
    totalSpent: 0,
    activeListings: 0,
    wishlistItems: 0,
    recentOrders: [],
    recentListings: []
  });
  const router = useRouter();

  const fetchCustomerData = useCallback(async () => {
    setLoading(true);
    setFatalError(null);
    setPartialErrors([]);

    const [ordersResult, productsResult, wishlistResult] = await Promise.allSettled([
      fetchAllOrders(),
      productsApiService.getMyProducts({ page: 1 }),
      marketplaceApiService.getWishlist()
    ]);

    const errors: string[] = [];
    if (ordersResult.status === 'rejected') {
      console.error('Failed to fetch customer orders:', ordersResult.reason);
      errors.push('Your orders could not be loaded.');
    }
    if (productsResult.status === 'rejected') {
      console.error('Failed to fetch customer listings:', productsResult.reason);
      errors.push('Your listings could not be loaded.');
    }
    if (wishlistResult.status === 'rejected') {
      console.error('Failed to fetch wishlist:', wishlistResult.reason);
      errors.push('Your wishlist could not be loaded.');
    }

    if (
      ordersResult.status === 'rejected' &&
      productsResult.status === 'rejected' &&
      wishlistResult.status === 'rejected'
    ) {
      setFatalError('Could not load your dashboard. Check your connection and try again.');
      setLoading(false);
      return;
    }

    const orders = ordersResult.status === 'fulfilled' ? ordersResult.value : null;
    const listings = productsResult.status === 'fulfilled'
      ? (Array.isArray(productsResult.value) ? productsResult.value : [])
      : [];
    const wishlist = wishlistResult.status === 'fulfilled' ? wishlistResult.value : [];

    const totalSpent = orders?.orders.reduce(
      (sum, order) => sum + Number(order.total_amount || 0),
      0
    ) ?? 0;

    setStats({
      totalOrders: orders?.total ?? 0,
      totalSpent,
      activeListings: listings.filter(listing => listing.isActive).length,
      wishlistItems: Array.isArray(wishlist) ? wishlist.length : 0,
      recentOrders: orders?.orders.slice(0, 3) ?? [],
      recentListings: listings.slice(0, 3)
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
      color: 'primary.light'
    },
    {
      title: 'Total Spent',
      value: `Ksh ${stats.totalSpent.toLocaleString()}`,
      icon: <TrendingUp size={24} />,
      color: 'success.light'
    },
    {
      title: 'Active Listings',
      value: stats.activeListings,
      icon: <Store size={24} />,
      color: 'secondary.light'
    },
    {
      title: 'Wishlist Items',
      value: stats.wishlistItems,
      icon: <Heart size={24} />,
      color: 'error.light'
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
      title: 'Sell Item',
      description: 'List a new product',
      icon: <Plus />,
      action: () => router.push('/dashboard/my-product'),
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
