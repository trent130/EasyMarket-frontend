"use client";

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Avatar
} from '@mui/material';
import {
  School,
  BookOnline,
  Assignment,
  Grade,
  Store,
  CalendarToday
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { ordersApiService } from '@/services/api/orders';
import { productsApiService } from '@/services/api/products';
import { BaseDashboard, StatCard, QuickAction, DashboardSection } from './BaseDashboard';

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
          productsApiService.getMyProducts({ page: 1 })
        ]);

        const totalSpent = orders.data?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0;
        const textbookOrders = orders.data?.filter(order =>
          order.items?.some(item => item.product?.categoryName?.toLowerCase().includes('textbook'))
        ) || [];

        setStats({
          totalTextbooks: textbookOrders.length,
          totalSpent,
          activeListings: Array.isArray(products) ? products.length : 0,
          completedAssignments: 12, // This would come from academic API
          upcomingDeadlines: 3, // This would come from academic API
          currentGPA: 3.7, // This would come from academic API
          recentOrders: orders.data?.slice(0, 3) || [],
          recentListings: Array.isArray(products) ? products.slice(0, 3) : [],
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

  const statCards: StatCard[] = [
    {
      title: 'Textbooks Owned',
      value: stats.totalTextbooks,
      icon: <BookOnline sx={{ fontSize: 24 }} />,
      color: 'primary.light'
    },
    {
      title: 'Assignments Done',
      value: stats.completedAssignments,
      icon: <Assignment sx={{ fontSize: 24 }} />,
      color: 'success.light'
    },
    {
      title: 'Active Listings',
      value: stats.activeListings,
      icon: <Store sx={{ fontSize: 24 }} />,
      color: 'secondary.light'
    },
    {
      title: 'Upcoming Deadlines',
      value: stats.upcomingDeadlines,
      icon: <Grade sx={{ fontSize: 24 }} />,
      color: 'error.light'
    }
  ];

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
      title: 'View Assignments',
      description: 'Check due dates',
      icon: <Assignment />,
      action: () => router.push('/dashboard/assignments'),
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
      title: 'Upcoming Events',
      items: stats.upcomingEvents.map(event => ({
        id: event.id,
        title: event.title,
        subtitle: event.description,
        date: event.date,
        type: event.type
      })),
      emptyMessage: 'No upcoming events',
      viewAllAction: () => router.push('/dashboard/calendar'),
      viewAllLabel: 'View All'
    },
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
      emptyMessage: 'No orders yet. Start shopping for textbooks!',
      viewAllAction: () => router.push('/dashboard/orders'),
      viewAllLabel: 'View All'
    }
  ];

  const userInfoContent = (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <Avatar sx={{ mr: 2, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
          {user?.first_name?.charAt(0) || user?.username?.charAt(0) || 'S'}
        </Avatar>
        <Box>
                    <Typography variant="h6">
                      {user?.first_name || user?.username}
                    </Typography>
          <Typography variant="body2" color="text.secondary">
                      Student ID: {user?.studentId || 'N/A'} | Course: {user?.course || 'N/A'}
                    </Typography>
                    {user?.year && (
            <Typography variant="body2" color="text.secondary">
                        Year: {user.year}
                      </Typography>
                    )}
        </Box>
          </Box>
      <Box sx={{ textAlign: 'right' }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main' }}>
          {stats.currentGPA.toFixed(1)}
                    </Typography>
        <Typography variant="body2" color="text.secondary">
          Current GPA
                          </Typography>
      </Box>
    </Box>
  );

  return (
    <BaseDashboard
      title="Student Dashboard"
      subtitle={`Welcome back, ${user?.first_name || user?.username}! Here's your academic overview`}
      icon={<School sx={{ mr: 2, color: 'primary.main' }} />}
      loading={loading}
      statCards={statCards}
      quickActions={quickActions}
      sections={sections}
      showUserInfo={true}
      userInfoContent={userInfoContent}
    />
  );
};
