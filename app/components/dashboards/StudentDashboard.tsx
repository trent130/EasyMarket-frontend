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
  Avatar,

} from '@mui/material';
import {
  School,
  BookOnline,
  Assignment,
  Grade,

  Store,
  CalendarToday,

} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { ordersApiService } from '@/services/api/orders';
import { myProductsApi } from '@/services/api/my-products';

interface StudentOrder {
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

interface StudentListing {
  id?: number;
  title?: string;
  price?: number;
  status?: string;
  created_at?: string;
  imageUrl?: string;
  condition?: string;
}

interface UpcomingEvent {
  id?: number;
  title?: string;
  date?: string;
  type?: string;
  description?: string;
}

interface StudentStats {
  totalTextbooks: number;
  totalSpent: number;
  activeListings: number;
  completedAssignments: number;
  upcomingDeadlines: number;
  currentGPA: number;
  recentOrders: StudentOrder[];
  recentListings: StudentListing[];
  upcomingEvents: UpcomingEvent[];
}

export const StudentDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<StudentStats>({
    totalTextbooks: 0,
    totalSpent: 0,
    activeListings: 0,
    completedAssignments: 0,
    upcomingDeadlines: 0,
    currentGPA: 0,
    recentOrders: [],
    recentListings: [],
    upcomingEvents: []
  });
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        setLoading(true);
        const [orders, products] = await Promise.all([
          ordersApiService.getOrders({ per_page: 5 }),
          myProductsApi.getMyProducts({ limit: 5 })
        ]);

        const totalSpent = orders.data?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0;
        const textbookOrders = orders.data?.filter(order =>
          order.items?.some(item => item.product?.categoryName?.toLowerCase().includes('textbook'))
        ) || [];

        setStats({
          totalTextbooks: textbookOrders.length,
          totalSpent,
          activeListings: products.total || 0,
          completedAssignments: 12, // This would come from academic API
          upcomingDeadlines: 3, // This would come from academic API
          currentGPA: 3.7, // This would come from academic API
          recentOrders: orders.data?.slice(0, 3) || [],
          recentListings: products.results?.slice(0, 3) || [],
          upcomingEvents: [
            { title: 'Midterm Exam - CS101', date: '2024-02-15', type: 'exam' },
            { title: 'Assignment Due - Math201', date: '2024-02-18', type: 'assignment' },
            { title: 'Project Presentation', date: '2024-02-22', type: 'presentation' }
          ]
        });
      } catch (error) {
        console.error('Failed to fetch student dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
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
      color: 'bg-green-50 text-green-600'
    },
    {
      title: 'View Assignments',
      description: 'Check due dates',
      icon: <Assignment />,
      action: () => router.push('/dashboard/assignments'),
      color: 'bg-purple-50 text-purple-600'
    },
    {
      title: 'Academic Calendar',
      description: 'Important dates',
      icon: <CalendarToday />,
      action: () => router.push('/dashboard/calendar'),
      color: 'bg-orange-50 text-orange-600'
    }
  ];

  return (
    <Box>
      <div className="mb-6">
        <Typography variant="h4" gutterBottom className="flex items-center text-foreground font-bold">
          <School className="mr-3 text-primary" />
          Student Dashboard
        </Typography>
        <Typography variant="body1" className="text-muted-foreground">
          Welcome back, {user?.firstName || user?.username}! Here's your academic overview
        </Typography>
      </div>

      {/* Student Info Card */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box>
          <Card className="mb-4">
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Avatar className="mr-4 bg-blue-100 text-blue-700">
                    {user?.firstName?.charAt(0) || user?.username?.charAt(0) || 'S'}
                  </Avatar>
                  <div>
                    <Typography variant="h6">
                      {user?.firstName || user?.username}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Student ID: {user?.studentId || 'N/A'} | Course: {user?.course || 'N/A'}
                    </Typography>
                    {user?.year && (
                      <Typography variant="body2" color="textSecondary">
                        Year: {user.year}
                      </Typography>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <Typography variant="h4" className="font-bold text-primary">
                    {stats.currentGPA.toFixed(1)}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Current GPA
                  </Typography>
                </div>
              </div>
            </CardContent>
          </Card>
        </Box>

        {/* Statistics Cards */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          <Box sx={{ flex: '1 1 calc(25% - 18px)', minWidth: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' } }}>
          <Card className="h-full">
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <Typography color="textSecondary" variant="body2">
                    Textbooks Owned
                  </Typography>
                  <Typography variant="h5" className="font-bold">
                    {stats.totalTextbooks}
                  </Typography>
                </div>
                <div className="p-3 rounded-full bg-primary/10">
                  <BookOnline className="text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          </Box>

          <Box sx={{ flex: '1 1 calc(25% - 18px)', minWidth: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' } }}>
            <Card className="h-full">
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <Typography color="textSecondary" variant="body2">
                      Assignments Done
                    </Typography>
                    <Typography variant="h5" className="font-bold">
                      {stats.completedAssignments}
                    </Typography>
                  </div>
                  <div className="p-3 rounded-full bg-green-50">
                    <Assignment className="text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: '1 1 calc(25% - 18px)', minWidth: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' } }}>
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
          </Box>

          <Box sx={{ flex: '1 1 calc(25% - 18px)', minWidth: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' } }}>
          <Card className="h-full">
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <Typography color="textSecondary" variant="body2">
                    Upcoming Deadlines
                  </Typography>
                  <Typography variant="h5" className="font-bold">
                    {stats.upcomingDeadlines}
                  </Typography>
                </div>
                <div className="p-3 rounded-full bg-red-50">
                  <Grade className="text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          </Box>
        </Box>

        {/* Quick Actions */}
        <Box>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                {quickActions.map((action, index) => (
                  <Box key={index} sx={{ flex: '1 1 calc(25% - 12px)', minWidth: { xs: '100%', sm: 'calc(50% - 8px)', md: 'calc(25% - 12px)' } }}>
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
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Upcoming Events */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          <Box sx={{ flex: '1 1 calc(50% - 12px)', minWidth: { xs: '100%', md: 'calc(50% - 12px)' } }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Upcoming Events
              </Typography>
              <div className="space-y-3">
                {stats.upcomingEvents.map((event, index) => (
                  <div key={index} className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <Typography variant="body2" className="font-medium">
                        {event.title}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {event.date ? new Date(event.date).toLocaleDateString() : 'N/A'}
                      </Typography>
                    </div>
                    <Chip
                      label={event.type}
                      size="small"
                      color={event.type === 'exam' ? 'error' : 'default'}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          </Box>

          {/* Recent Textbook Orders */}
          <Box sx={{ flex: '1 1 calc(50% - 12px)', minWidth: { xs: '100%', md: 'calc(50% - 12px)' } }}>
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
                    No orders yet. Start shopping for textbooks!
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
                            {order.created_at ? new Date(order.created_at).toLocaleDateString() : 'N/A'}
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
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
