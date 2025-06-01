"use client";

import { useState, useEffect } from 'react';

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  CalendarToday,
  TrendingUp,
  FilterList,
  Download
} from '@mui/icons-material';
import { analyticsApi } from '@/services/api/analyticsApi';
import { AnalyticsData } from '@/types/common';

export default function Analytics() {
  const [timeframe, setTimeframe] = useState('month');
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [salesData, setSalesData] = useState<Array<{
    name: string;
    sales: number;
    profit: number;
    orders: number;
  }>>([]);
  const [categoryData, setCategoryData] = useState<Array<{
    name: string;
    value: number;
  }>>([]);
  const [customerData, setCustomerData] = useState<Array<{
    name: string;
    value: number;
  }>>([]);

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      setLoading(true);
      try {
        // Fetch analytics data from API
        const params = {
          timeframe,
          period: timeframe === 'week' ? 'day' : timeframe === 'month' ? 'week' : 'month'
        };

        const data = await analyticsApi.getDashboardMetrics(params);
        setAnalyticsData(data);

        // Transform API data for charts
        if (data.sales_data && Array.isArray(data.sales_data)) {
          setSalesData(data.sales_data);
        }

        if (data.category_data && Array.isArray(data.category_data)) {
          setCategoryData(data.category_data);
        }

        if (data.customer_data && Array.isArray(data.customer_data)) {
          setCustomerData(data.customer_data);
        }

      } catch (error) {
        // Log error for debugging but don't show to user
        console.error('Failed to fetch analytics data:', error);
        // Keep empty data - component will render empty state
        setAnalyticsData(null);
        setSalesData([]);
        setCategoryData([]);
        setCustomerData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalyticsData();
  }, [timeframe]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  const handleExport = async () => {
    try {
      const params = {
        timeframe,
        format: 'pdf' // or 'csv', 'xlsx'
      };

      const blob = await analyticsApi.exportReport(params);

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `analytics-report-${timeframe}-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export report:', error);
    }
  };

  return (
    <div className="container mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Analytics</h1>
          <p className="text-gray-600">Detailed insights into your business performance</p>
        </div>

        <div className="flex items-center space-x-2">
          <div className="bg-white rounded-md shadow-sm">
            <button
              className={`px-4 py-2 text-sm font-medium rounded-l-md ${timeframe === 'week' ? 'bg-blue-100 text-blue-700' : 'text-gray-700'}`}
              onClick={() => setTimeframe('week')}
            >
              Week
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium ${timeframe === 'month' ? 'bg-blue-100 text-blue-700' : 'text-gray-700'}`}
              onClick={() => setTimeframe('month')}
            >
              Month
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium rounded-r-md ${timeframe === 'year' ? 'bg-blue-100 text-blue-700' : 'text-gray-700'}`}
              onClick={() => setTimeframe('year')}
            >
              Year
            </button>
          </div>

          <button className="flex items-center px-3 py-2 bg-white rounded-md shadow-sm text-sm font-medium text-gray-700">
            <CalendarToday fontSize="small" className="mr-1" />
            Custom Range
          </button>

          <button className="flex items-center px-3 py-2 bg-white rounded-md shadow-sm text-sm font-medium text-gray-700">
            <FilterList fontSize="small" className="mr-1" />
            Filter
          </button>

          <button
            onClick={handleExport}
            className="flex items-center px-3 py-2 bg-white rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Download fontSize="small" className="mr-1" />
            Export
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 animate-pulse">
          <div className="bg-white rounded-lg shadow-md p-6 h-80"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6 h-64"></div>
            <div className="bg-white rounded-lg shadow-md p-6 h-64"></div>
          </div>
        </div>
      ) : (
        <>
          {/* Sales Performance Chart */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Sales Performance</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={salesData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="sales" stroke="#8884d8" activeDot={{ r: 8 }} name="Sales ($)" />
                  <Line type="monotone" dataKey="profit" stroke="#82ca9d" name="Profit ($)" />
                  <Line type="monotone" dataKey="orders" stroke="#ffc658" name="Orders" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Product Categories */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Sales by Category</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `${value}%`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Customer Breakdown */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Customer Breakdown</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={customerData}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" name="Customers (%)" fill="#8884d8">
                      {customerData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Key Performance Metrics</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="border rounded-lg p-4">
                <p className="text-sm text-gray-500">Average Order Value</p>
                <p className="text-2xl font-bold">
                  ${analyticsData?.metrics?.average_order_value?.toFixed(2) || '0.00'}
                </p>
                <div className="flex items-center mt-2">
                  <TrendingUp className={`h-4 w-4 ${(analyticsData?.metrics?.aov_change || 0) >= 0 ? 'text-green-500' : 'text-red-500 transform rotate-180'}`} />
                  <span className={`text-xs ml-1 ${(analyticsData?.metrics?.aov_change || 0) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {(analyticsData?.metrics?.aov_change || 0) >= 0 ? '+' : ''}{analyticsData?.metrics?.aov_change?.toFixed(1) || '0.0'}% vs last period
                  </span>
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <p className="text-sm text-gray-500">Conversion Rate</p>
                <p className="text-2xl font-bold">
                  {analyticsData?.metrics?.conversion_rate?.toFixed(1) || '0.0'}%
                </p>
                <div className="flex items-center mt-2">
                  <TrendingUp className={`h-4 w-4 ${(analyticsData?.metrics?.conversion_change || 0) >= 0 ? 'text-green-500' : 'text-red-500 transform rotate-180'}`} />
                  <span className={`text-xs ml-1 ${(analyticsData?.metrics?.conversion_change || 0) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {(analyticsData?.metrics?.conversion_change || 0) >= 0 ? '+' : ''}{analyticsData?.metrics?.conversion_change?.toFixed(1) || '0.0'}% vs last period
                  </span>
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <p className="text-sm text-gray-500">Customer Acquisition Cost</p>
                <p className="text-2xl font-bold">
                  ${analyticsData?.metrics?.customer_acquisition_cost?.toFixed(2) || '0.00'}
                </p>
                <div className="flex items-center mt-2">
                  <TrendingUp className={`h-4 w-4 ${(analyticsData?.metrics?.cac_change || 0) <= 0 ? 'text-green-500' : 'text-red-500 transform rotate-180'}`} />
                  <span className={`text-xs ml-1 ${(analyticsData?.metrics?.cac_change || 0) <= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {(analyticsData?.metrics?.cac_change || 0) >= 0 ? '+' : ''}{analyticsData?.metrics?.cac_change?.toFixed(1) || '0.0'}% vs last period
                  </span>
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <p className="text-sm text-gray-500">Customer Lifetime Value</p>
                <p className="text-2xl font-bold">
                  ${analyticsData?.metrics?.customer_lifetime_value?.toFixed(2) || '0.00'}
                </p>
                <div className="flex items-center mt-2">
                  <TrendingUp className={`h-4 w-4 ${(analyticsData?.metrics?.clv_change || 0) >= 0 ? 'text-green-500' : 'text-red-500 transform rotate-180'}`} />
                  <span className={`text-xs ml-1 ${(analyticsData?.metrics?.clv_change || 0) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {(analyticsData?.metrics?.clv_change || 0) >= 0 ? '+' : ''}{analyticsData?.metrics?.clv_change?.toFixed(1) || '0.0'}% vs last period
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Properly intergrate the apis
 */