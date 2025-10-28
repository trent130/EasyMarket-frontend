"use client";

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Button,
  Chip,
  Avatar
} from '@mui/material';
import {
  ShoppingCart,
  Favorite,
  Store,
  TrendingUp,
  Add,
  Visibility
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { ordersApiService } from '@/services/api/orders';
import { myProductsApi } from '@/services/api/my-products';
import { marketplaceApiService } from '@/services/api/marketplace';
import { BaseDashboard, StatCard, QuickAction, RecentItem, DashboardSection } from './BaseDashboard';

interface RecentOrder {
  id?: number;
  total_amount?: number;
  status?: string;
  created_at?: string;
  items?: Array<{
    product?: {
      title?: string;
    };
  }>;
}

interface RecentListing {
  id?: number;
  title?: string;
  price?: number;
  status?: string;
  created_at?: string;
  imageUrl?: string;
  condition?: string;
}

interface CustomerStats {
  totalOrders: number;
  totalSpent: number;
  activeListings: number;
  wishlistItems: number;
  cartItems: number;
  recentOrders: RecentOrder[];
  recentListings: RecentListing[];
}

export const CustomerDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<CustomerStats>({
    totalOrders: 0,
    totalSpent: 0,
    activeListings: 0,
    wishlistItems: 0,
    cartItems: 0,
    recentOrders: [],
    recentListings: []
  });
  const router = useRouter();

  useEffect(() => {
    const fetchCustomerData = async () => {
      try {
        setLoading(true);
        const [orders, products, wishlist, cart] = await Promise.all([
          ordersApiService.getOrders({ per_page: 5 }),
          myProductsApi.getMyProducts({ limit: 5 }),
          marketplaceApiService.getWishlist(),
          marketplaceApiService.getCart()
        ]);

        const totalSpent = orders.data?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0;

        setStats({
          totalOrders: orders.meta?.total || 0,
          totalSpent,
          activeListings: products.total || 0,
          wishlistItems: Array.isArray(wishlist) ? wishlist.length : 0,
          cartItems: Array.isArray(cart) ? cart.length : 0,
          recentOrders: orders.data?.slice(0, 3) || [],
          recentListings: products.results?.slice(0, 3) || []
        });
      } catch (error) {
        console.error('Failed to fetch customer dashboard data:', error);
        // Set default empty stats to prevent crashes
        setStats({
          totalOrders: 0,
          totalSpent: 0,
          activeListings: 0,
          wishlistItems: 0,
          cartItems: 0,
          recentOrders: [],
          recentListings: []
        });
      } finally {
        setLoading(false);
      }
    };

    fetchCustomerData();
  }, []);

  const statCards: StatCard[] = [
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: <ShoppingCart sx={{ fontSize: 24 }} />,
      color: 'primary.light'
    },
    {
      title: 'Total Spent',
      value: `$${stats.totalSpent.toFixed(2)}`,
      icon: <TrendingUp sx={{ fontSize: 24 }} />,
      color: 'success.light'
    },
    {
      title: 'Active Listings',
      value: stats.activeListings,
      icon: <Store sx={{ fontSize: 24 }} />,
      color: 'secondary.light'
    },
    {
      title: 'Wishlist Items',
      value: stats.wishlistItems,
      icon: <Favorite sx={{ fontSize: 24 }} />,
      color: 'error.light'
    }
  ];

  const quickActions: QuickAction[] = [
    {
      title: 'Browse Products',
      description: 'Discover new items',
      icon: <ShoppingCart />,
      action: () => router.push('/product'),
      color: 'bg-blue-50 text-blue-600'
    },
    {
      title: 'Sell Item',
      description: 'List a new product',
      icon: <Add />,
      action: () => router.push('/dashboard/my-product'),
      color: 'bg-green-50 text-green-600'
    },
    {
      title: 'View Orders',
      description: 'Track your purchases',
      icon: <Visibility />,
      action: () => router.push('/dashboard/orders'),
      color: 'bg-purple-50 text-purple-600'
    }
  ];

  const sections: DashboardSection[] = [
    {
      title: 'Recent Orders',
      items: stats.recentOrders.map(order => ({
        id: order.id,
        title: `Order #${order.id}`,
        subtitle: order.items?.[0]?.product?.title || 'Multiple items',
        date: order.created_at,
        status: order.status,
        amount: order.total_amount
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
        subtitle: `$${listing.price}`,
        date: listing.created_at,
        status: listing.condition || 'active',
        imageUrl: listing.imageUrl
      })),
      emptyMessage: 'No listings yet. Start selling!',
      viewAllAction: () => router.push('/dashboard/my-product'),
      viewAllLabel: 'View All'
    }
  ];

  return (
    <BaseDashboard
      title="My Dashboard"
      subtitle="Welcome back! Here's your marketplace overview"
      icon={<Store sx={{ mr: 2, color: 'primary.main' }} />}
      loading={loading}
      statCards={statCards}
      quickActions={quickActions}
      sections={sections}
    />
  );
};