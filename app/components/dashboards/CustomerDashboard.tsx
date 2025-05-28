"use client";

import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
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
import { ordersApi } from '@/services/api/orders';
import { myProductsApi } from '@/services/api/my-products';
import { wishlistApi } from '@/services/api/wishlist';
import { cartApi } from '@/services/api/cart';

interface CustomerStats {
  totalOrders: number;
  totalSpent: number;
  activeListings: number;
  wishlistItems: number;
  cartItems: number;
  recentOrders: any[];
  recentListings: any[];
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
          ordersApi.getOrders({ limit: 5 }),
          myProductsApi.getMyProducts({ limit: 5 }),
          wishlistApi.getWishlist(),
          cartApi.getCart()
        ]);

        const totalSpent = orders.results?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0;

        setStats({
          totalOrders: orders.total || 0,
          totalSpent,
          activeListings: products.total || 0,
          wishlistItems: Array.isArray(wishlist.items) ? wishlist.items.length : 0,
          cartItems: Array.isArray(cart.items) ? cart.items.length : 0,
          recentOrders: orders.results?.slice(0, 3) || [],
          recentListings: products.results?.slice(0, 3) || []
        });
      } catch (error) {
        console.error('Failed to fetch customer dashboard data:', error);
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
    <Box p={3}>
      <Typography variant="h4" gutterBottom className="flex items-center">
        <Store className="mr-2" />
        My Dashboard
      </Typography>
      <Typography variant="body1" color="textSecondary" gutterBottom>
        Welcome back! Here's your marketplace overview
      </Typography>

      <Grid container spacing={3}>
        {/* Statistics Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <Card className="h-full">
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <Typography color="textSecondary" variant="body2">
                    Total Orders
                  </Typography>
                  <Typography variant="h5" className="font-bold">
                    {stats.totalOrders}
                  </Typography>
                </div>
                <div className="p-3 rounded-full bg-blue-50">
                  <ShoppingCart className="text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="h-full">
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <Typography color="textSecondary" variant="body2">
                    Total Spent
                  </Typography>
                  <Typography variant="h5" className="font-bold">
                    ${stats.totalSpent.toFixed(2)}
                  </Typography>
                </div>
                <div className="p-3 rounded-full bg-green-50">
                  <TrendingUp className="text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="h-full">
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <Typography color="textSecondary" variant="body2">
                    Active Listings
                  </Typography>
                  <Typography variant="h5" className="font-bold">
                    {stats.activeListings}
                  </Typography>
                </div>
                <div className="p-3 rounded-full bg-purple-50">
                  <Store className="text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="h-full">
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <Typography color="textSecondary" variant="body2">
                    Wishlist Items
                  </Typography>
                  <Typography variant="h5" className="font-bold">
                    {stats.wishlistItems}
                  </Typography>
                </div>
                <div className="p-3 rounded-full bg-pink-50">
                  <Favorite className="text-pink-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Grid container spacing={2}>
                {quickActions.map((action, index) => (
                  <Grid item xs={12} sm={4} key={index}>
                    <button
                      onClick={action.action}
                      className="w-full p-4 text-left border rounded-lg hover:shadow-md transition-all"
                    >
                      <div className={`inline-flex p-2 rounded-lg ${action.color} mb-2`}>
                        {action.icon}
                      </div>
                      <Typography variant="body1" className="font-medium">
                        {action.title}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        {action.description}
                      </Typography>
                    </button>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Orders */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <div className="flex justify-between items-center mb-4">
                <Typography variant="h6">Recent Orders</Typography>
                <Button 
                  size="small" 
                  onClick={() => router.push('/dashboard/orders')}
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
                    <div key={index} className="flex justify-between items-center p-3 border rounded-lg">
                      <div>
                        <Typography variant="body2" className="font-medium">
                          Order #{order.id}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {new Date(order.created_at).toLocaleDateString()}
                        </Typography>
                      </div>
                      <div className="text-right">
                        <Chip 
                          label={order.status} 
                          size="small"
                          color={order.status === 'delivered' ? 'success' : 'default'}
                        />
                        <Typography variant="body2" className="font-medium mt-1">
                          ${order.total_amount?.toFixed(2)}
                        </Typography>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Listings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <div className="flex justify-between items-center mb-4">
                <Typography variant="h6">My Recent Listings</Typography>
                <Button 
                  size="small" 
                  onClick={() => router.push('/dashboard/my-product')}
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
                    <div key={index} className="flex items-center p-3 border rounded-lg">
                      <Avatar 
                        src={product.imageUrl} 
                        alt={product.title}
                        className="mr-3"
                      />
                      <div className="flex-1">
                        <Typography variant="body2" className="font-medium">
                          {product.title}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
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
        </Grid>
      </Grid>
    </Box>
  );
};
