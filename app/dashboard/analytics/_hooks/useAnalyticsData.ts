'use client';

import { useCallback, useEffect, useState } from 'react';
import { analyticsApi } from '@/services/api/analyticsApi';
import type { AnalyticsData } from '@/types/common';
import type { CategoryDataPoint, CustomerDataPoint, SalesDataPoint } from '../_lib/types';

export function useAnalyticsData() {
  const [timeframe, setTimeframe] = useState('month');
  const [sortBy, setSortBy] = useState('sales');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [salesData, setSalesData] = useState<SalesDataPoint[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryDataPoint[]>([]);
  const [customerData, setCustomerData] = useState<CustomerDataPoint[]>([]);

  const fetchAnalyticsData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch analytics data from API
      const params = { period: timeframe };

      const data = await analyticsApi.getDashboardMetrics(params);
      setAnalyticsData(data);

      // Transform API data for charts
      if (data.sales_data && Array.isArray(data.sales_data)) {
        const sortedSalesData = [...data.sales_data].sort((a, b) => {
          // Profit may be null (no cost data); sort it like zero.
          const aValue = Number(a[sortBy as keyof typeof a] ?? 0);
          const bValue = Number(b[sortBy as keyof typeof b] ?? 0);
          return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
        });
        setSalesData(sortedSalesData);
      }

      if (data.category_data && Array.isArray(data.category_data)) {
        const sortedCategoryData = [...data.category_data].sort((a, b) => {
          return sortOrder === 'asc' ? a.value - b.value : b.value - a.value;
        });
        setCategoryData(sortedCategoryData);
      }

      if (data.customer_data && Array.isArray(data.customer_data)) {
        const sortedCustomerData = [...data.customer_data].sort((a, b) => {
          return sortOrder === 'asc' ? a.value - b.value : b.value - a.value;
        });
        setCustomerData(sortedCustomerData);
      }

    } catch (err) {
      console.error('Failed to fetch analytics data:', err);
      setError('Analytics could not be loaded. Check your connection and try again.');
      setAnalyticsData(null);
      setSalesData([]);
      setCategoryData([]);
      setCustomerData([]);
    } finally {
      setLoading(false);
    }
  }, [timeframe, sortBy, sortOrder]);

  useEffect(() => {
    fetchAnalyticsData();
  }, [fetchAnalyticsData]);

  // The backend reports profit as null when no cost data exists; an empty
  // series is not rendered at all rather than drawn as a flat zero line.
  const hasProfitData = salesData.some((entry) => entry.profit !== null);

  const handleExport = () => {
    const rows = [
      ['Period', 'Sales (KES)', 'Profit (KES)', 'Orders'],
      ...salesData.map(d => [d.name, d.sales, d.profit ?? '', d.orders]),
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${timeframe}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return {
    timeframe,
    setTimeframe,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    loading,
    error,
    analyticsData,
    salesData,
    categoryData,
    customerData,
    hasProfitData,
    fetchAnalyticsData,
    handleExport,
  };
}
