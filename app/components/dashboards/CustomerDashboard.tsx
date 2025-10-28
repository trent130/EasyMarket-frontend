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
    <Box sx={{ width: '100%', maxWidth: '100%', px: 0 }}>
      <Box sx={{ mb: 2 }}>
        <Typography variant="body1" color="text.secondary">
          Welcome back! Here's your marketplace overview
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {/* Statistics Cards */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 1.5, width: '100%' }}>
          <Card 
            sx={{ 
              height: '100%',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              transition: 'all 0.3s ease-in-out',
              '&:hover': {
                boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 500 }}>
                    Total Orders
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, mt: 1 }}>
                    {stats.totalOrders}
                  </Typography>
                </Box>
                <Box sx={{ p: 2, borderRadius: '50%', bgcolor: 'primary.light', color: 'primary.contrastText' }}>
                  <ShoppingCart sx={{ fontSize: 24 }} />
                </Box>
              </Box>
            </CardContent>
          </Card>

          <Card 
            sx={{ 
              height: '100%',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              transition: 'all 0.3s ease-in-out',
              '&:hover': {
                boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 500 }}>
                    Total Spent
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, mt: 1 }}>
                    ${stats.totalSpent.toFixed(2)}
                  </Typography>
                </Box>
                <Box sx={{ p: 2, borderRadius: '50%', bgcolor: 'success.light', color: 'success.contrastText' }}>
                  <TrendingUp sx={{ fontSize: 24 }} />
                </Box>
              </Box>
            </CardContent>
          </Card>

          <Card 
            sx={{ 
              height: '100%',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              transition: 'all 0.3s ease-in-out',
              '&:hover': {
                boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 500 }}>
                    Active Listings
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, mt: 1 }}>
                    {stats.activeListings}
                  </Typography>
                </Box>
                <Box sx={{ p: 2, borderRadius: '50%', bgcolor: 'secondary.light', color: 'secondary.contrastText' }}>
                  <Store sx={{ fontSize: 24 }} />
                </Box>
              </Box>
            </CardContent>
          </Card>

          <Card 
            sx={{ 
              height: '100%',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              transition: 'all 0.3s ease-in-out',
              '&:hover': {
                boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 500 }}>
                    Wishlist Items
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, mt: 1 }}>
                    {stats.wishlistItems}
                  </Typography>
                </Box>
                <Box sx={{ p: 2, borderRadius: '50%', bgcolor: 'error.light', color: 'error.contrastText' }}>
                  <Favorite sx={{ fontSize: 24 }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Quick Actions */}
        <Box>
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <Typography variant="h6" gutterBottom className="text-foreground font-semibold mb-4">
                Quick Actions
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1.5, width: '100%' }}>
                {quickActions.map((action, index) => (
                  <button
                    key={index}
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
                ))}
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Recent Orders */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 1.5, width: '100%' }}>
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

          {/* Recent Listings */}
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
  );
};

