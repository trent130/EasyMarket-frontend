"use client";

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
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

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  const quickActions = [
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

  return (
    <Box>
      <div className="mb-6">
        <Typography variant="h4" gutterBottom className="flex items-center text-gray-900 font-bold">
          <Store className="mr-3 text-blue dark:text-white" />
          <div className="dash dark:text-white">
            My Dashboard
          </div>

        </Typography>
        <Typography variant="body1" color="textSecondary" className="text-gray-600">
          Welcome back! Here's your marketplace overview
        </Typography>
      </div>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Statistics Cards */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          <Box sx={{ flex: '1 1 calc(25% - 18px)', minWidth: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' } }}>
            <Card className="h-full shadow-sm hover:shadow-md transition-shadow duration-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Typography color="textSecondary" variant="body2" className="text-gray-500 font-medium">
                      Total Orders
                    </Typography>
                    <Typography variant="h4" className="font-bold text-gray-900 dark:text-white mt-1">
                      {stats.totalOrders}
                    </Typography>
                  </div>
                  <div className="p-3 rounded-full bg-blue-50">
                    <ShoppingCart className="text-blue-600 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: '1 1 calc(25% - 18px)', minWidth: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' } }}>
            <Card className="h-full shadow-sm hover:shadow-md transition-shadow duration-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Typography color="textSecondary" variant="body2" className="text-gray-500 font-medium">
                      Total Spent
                    </Typography>
                    <Typography variant="h4" className="font-bold text-gray-900 mt-1 dark:text-white">
                      ${stats.totalSpent.toFixed(2)}
                    </Typography>
                  </div>
                  <div className="p-3 rounded-full bg-green-50">
                    <TrendingUp className="text-green-600 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: '1 1 calc(25% - 18px)', minWidth: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' } }}>
            <Card className="h-full shadow-sm hover:shadow-md transition-shadow duration-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Typography color="textSecondary" variant="body2" className="text-gray-500 font-medium">
                      Active Listings
                    </Typography>
                    <Typography variant="h4" className="font-bold text-gray-900 mt-1 dark:text-white">
                      {stats.activeListings}
                    </Typography>
                  </div>
                  <div className="p-3 rounded-full bg-purple-50">
                    <Store className="text-purple-600 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: '1 1 calc(25% - 18px)', minWidth: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' } }}>
            <Card className="h-full shadow-sm hover:shadow-md transition-shadow duration-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Typography color="textSecondary" variant="body2" className="text-gray-500 font-medium">
                      Wishlist Items
                    </Typography>
                    <Typography variant="h4" className="font-bold text-gray-900 mt-1 dark:text-white">
                      {stats.wishlistItems}
                    </Typography>
                  </div>
                  <div className="p-3 rounded-full bg-pink-50">
                    <Favorite className="text-pink-600 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Quick Actions */}
        <Box>
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <Typography variant="h6" gutterBottom className="text-foreground font-semibold mb-4">
                Quick Actions
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                {quickActions.map((action, index) => (
                  <Box key={index} sx={{ flex: '1 1 calc(33.333% - 16px)', minWidth: { xs: '100%', sm: 'calc(33.333% - 16px)' } }}>
                    <button
                      onClick={action.action}
                      className="w-full p-6 text-left border border-border rounded-lg hover:shadow-md transition-all duration-200 hover:border-primary/50 bg-card hover:bg-accent"
                    >
                      <div className={`inline-flex p-3 rounded-lg ${action.color} mb-3`}>
                        {action.icon}
                      </div>
                      <Typography variant="body1" className="font-semibold text-foreground mb-1">
                        {action.title}
                      </Typography>
                      <Typography variant="body2" className="text-muted-foreground">
                        {action.description}
                      </Typography>
                    </button>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Recent Orders */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          <Box sx={{ flex: '1 1 calc(50% - 12px)', minWidth: { xs: '100%', md: 'calc(50% - 12px)' } }}>
          <Card className="shadow-sm h-full">
            <CardContent className="p-6">
              <div className="flex justify-between items-center mb-6">
                <Typography variant="h6" className="text-foreground font-semibold">Recent Orders</Typography>
                <Button
                  size="small"
                  onClick={() => router.push('/dashboard/orders')}
                  className="text-primary hover:bg-accent"
                >
                  View All
                </Button>
              </div>
              {stats.recentOrders.length === 0 ? (
                <Typography variant="body2" color="textSecondary" className="text-center py-4">
                  No orders yet. Start shopping!
                </Typography>
              ) : (
                <div className="space-y-3">
                  {stats.recentOrders.map((order, index) => (
                    <div key={index} className="flex justify-between items-center p-3 border border-border rounded-lg bg-card">
                      <div>
                        <Typography variant="body2" className="font-medium text-foreground">
                          Order #{order.id}
                        </Typography>
                        <Typography variant="caption" className="text-muted-foreground">
                          {order.created_at ? new Date(order.created_at).toLocaleDateString() : 'N/A'}
                        </Typography>
                      </div>
                      <div className="text-right">
                        <Chip
                          label={order.status}
                          size="small"
                          color={order.status === 'delivered' ? 'success' : 'default'}
                        />
                        <Typography variant="body2" className="font-medium mt-1 text-foreground">
                          ${order.total_amount?.toFixed(2)}
                        </Typography>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          </Box>

          {/* Recent Listings */}
          <Box sx={{ flex: '1 1 calc(50% - 12px)', minWidth: { xs: '100%', md: 'calc(50% - 12px)' } }}>
            <Card className="shadow-sm h-full">
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <Typography variant="h6" className="text-foreground font-semibold">My Recent Listings</Typography>
                  <Button
                    size="small"
                    onClick={() => router.push('/dashboard/my-product')}
                    className="text-primary hover:bg-accent"
                  >
                    View All
                  </Button>
                </div>
                {stats.recentListings.length === 0 ? (
                  <Typography variant="body2" color="textSecondary" className="text-center py-4">
                    No listings yet. Start selling!
                  </Typography>
                ) : (
                  <div className="space-y-3">
                    {stats.recentListings.map((product, index) => (
                      <div key={index} className="flex items-center p-3 border border-border rounded-lg bg-card">
                        <Avatar
                          src={product.imageUrl}
                          alt={product.title}
                          className="mr-3"
                        />
                        <div className="flex-1">
                          <Typography variant="body2" className="font-medium text-foreground">
                            {product.title}
                          </Typography>
                          <Typography variant="caption" className="text-muted-foreground">
                            ${product.price}
                          </Typography>
                        </div>
                        <Chip
                          label={product.condition || 'active'}
                          size="small"
                          color="primary"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
