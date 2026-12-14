"use client";

import { useCallback, useState, useEffect } from 'react';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  ButtonGroup,
  IconButton,
  Tooltip,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  TrendingUp,
  Download,
  Sort,
  Refresh
} from '@mui/icons-material';
import { analyticsApi } from '@/services/api/analyticsApi';
import { AnalyticsData } from '@/types/common';
import { AdminOnly } from '@/components/RoleGuard';
import { LoadingState } from '@/components/LoadingState';
import { ErrorState } from '@/components/ui/error-state';

export default function Analytics() {
  return (
    <AdminOnly>
      <AnalyticsContent />
    </AdminOnly>
  );
}

function AnalyticsContent() {
  const theme = useTheme();
  const [timeframe, setTimeframe] = useState('month');
  const [sortBy, setSortBy] = useState('sales');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [salesData, setSalesData] = useState<Array<{
    name: string;
    sales: number;
    profit: number | null;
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

  // Theme-aware chart palette; the tokens already switch with the theme.
  const COLORS = [
    'hsl(var(--chart-1))',
    'hsl(var(--chart-2))',
    'hsl(var(--chart-3))',
    'hsl(var(--chart-4))',
    'hsl(var(--chart-5))',
  ];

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

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box className="card-surface" sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="overline" color="text.secondary">
              Dashboard
            </Typography>
            <Typography variant="h6" component="h2" sx={{ fontWeight: 600, color: 'text.primary' }}>
              Analytics
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Detailed insights into your business performance
            </Typography>
          </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {/* Timeframe Selector */}
          <ButtonGroup variant="outlined" size="small">
            <Button
              variant={timeframe === 'week' ? 'contained' : 'outlined'}
              onClick={() => setTimeframe('week')}
            >
              Week
            </Button>
            <Button
              variant={timeframe === 'month' ? 'contained' : 'outlined'}
              onClick={() => setTimeframe('month')}
            >
              Month
            </Button>
            <Button
              variant={timeframe === 'year' ? 'contained' : 'outlined'}
              onClick={() => setTimeframe('year')}
            >
              Year
            </Button>
          </ButtonGroup>

          {/* Sort Controls */}
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Sort By</InputLabel>
            <Select
              value={sortBy}
              label="Sort By"
              onChange={(e) => setSortBy(e.target.value)}
            >
              <MenuItem value="sales">Sales</MenuItem>
              <MenuItem value="profit">Profit</MenuItem>
              <MenuItem value="orders">Orders</MenuItem>
            </Select>
          </FormControl>

          <Tooltip title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}>
            <IconButton
              aria-label={`Sort ${sortOrder === 'asc' ? 'descending' : 'ascending'}`}
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              sx={{ 
                transform: sortOrder === 'asc' ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform var(--motion-standard) var(--ease-standard)'
              }}
            >
              <Sort />
            </IconButton>
          </Tooltip>

          <Tooltip title="Refresh Data">
            <IconButton aria-label="Refresh data" onClick={fetchAnalyticsData}>
              <Refresh />
            </IconButton>
          </Tooltip>

          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={handleExport}
            size="small"
          >
            Export
          </Button>
        </Box>
        </Box>
      </Box>

      {loading ? (
        <LoadingState
          variant="skeleton"
          count={5}
          className="min-h-[400px] flex-col"
          aria-label="Loading analytics"
        />
      ) : error ? (
        <Card>
          <CardContent>
            <ErrorState
              title="Unable to load analytics"
              message={error}
              onRetry={() => void fetchAnalyticsData()}
            />
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Sales Performance Chart */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Sales Performance
              </Typography>
              <Box sx={{ height: 400 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={salesData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fill: theme.palette.text.secondary }}
                      axisLine={{ stroke: theme.palette.divider }}
                    />
                    <YAxis 
                      tick={{ fill: theme.palette.text.secondary }}
                      axisLine={{ stroke: theme.palette.divider }}
                    />
                    <RechartsTooltip 
                      contentStyle={{
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                        borderRadius: theme.shape.borderRadius,
                        color: theme.palette.text.primary
                      }}
                    />
                  <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="sales" 
                      stroke={COLORS[0]} 
                      strokeWidth={2}
                      activeDot={{ r: 8 }} 
                      name="Sales ($)" 
                    />
                    {hasProfitData && (
                      <Line 
                        type="monotone" 
                        dataKey="profit" 
                        stroke={COLORS[1]} 
                        strokeWidth={2}
                        name="Profit ($)" 
                      />
                    )}
                    <Line 
                      type="monotone" 
                      dataKey="orders" 
                      stroke={COLORS[2]} 
                      strokeWidth={2}
                      name="Orders" 
                    />
                </LineChart>
              </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 3, mb: 3 }}>
            {/* Product Categories */}
            <Box>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                    Sales by Category
                  </Typography>
                  <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                          fill={COLORS[0]}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                        <RechartsTooltip 
                          formatter={(value) => `${value}%`}
                          contentStyle={{
                            backgroundColor: theme.palette.background.paper,
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: theme.shape.borderRadius,
                            color: theme.palette.text.primary
                          }}
                        />
                  </PieChart>
                </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Box>

            {/* Customer Breakdown */}
            <Box>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                    Customer Breakdown
                  </Typography>
                  <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={customerData}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                        <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                        <XAxis 
                          dataKey="name" 
                          tick={{ fill: theme.palette.text.secondary }}
                          axisLine={{ stroke: theme.palette.divider }}
                        />
                        <YAxis 
                          tick={{ fill: theme.palette.text.secondary }}
                          axisLine={{ stroke: theme.palette.divider }}
                        />
                        <RechartsTooltip 
                          contentStyle={{
                            backgroundColor: theme.palette.background.paper,
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: theme.shape.borderRadius,
                            color: theme.palette.text.primary
                          }}
                        />
                    <Legend />
                        <Bar dataKey="value" name="Customers (%)" fill={COLORS[0]}>
                      {customerData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          </Box>

          {/* Key Metrics */}
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                Key Performance Metrics
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 3 }}>
                <Box>
                  <Paper 
                    elevation={0} 
                    sx={{ 
                      p: 2, 
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: 2,
                      height: '100%'
                    }}
                  >
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Average Order Value
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                  {`Ksh ${(analyticsData?.metrics?.average_order_value ?? 0).toLocaleString()}`}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <TrendingUp 
                        sx={{ 
                          fontSize: 16, 
                          mr: 0.5,
                          color: (analyticsData?.metrics?.aov_change || 0) >= 0 ? 'success.main' : 'error.main',
                          transform: (analyticsData?.metrics?.aov_change || 0) < 0 ? 'rotate(180deg)' : 'none'
                        }} 
                      />
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          color: (analyticsData?.metrics?.aov_change || 0) >= 0 ? 'success.main' : 'error.main'
                        }}
                      >
                    {(analyticsData?.metrics?.aov_change || 0) >= 0 ? '+' : ''}{analyticsData?.metrics?.aov_change?.toFixed(1) || '0.0'}% vs last period
                      </Typography>
                    </Box>
                  </Paper>
                </Box>

                <Box>
                  <Paper 
                    elevation={0} 
                    sx={{ 
                      p: 2, 
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: 2,
                      height: '100%'
                    }}
                  >
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Conversion Rate
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                  {analyticsData?.metrics?.conversion_rate?.toFixed(1) || '0.0'}%
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <TrendingUp 
                        sx={{ 
                          fontSize: 16, 
                          mr: 0.5,
                          color: (analyticsData?.metrics?.conversion_change || 0) >= 0 ? 'success.main' : 'error.main',
                          transform: (analyticsData?.metrics?.conversion_change || 0) < 0 ? 'rotate(180deg)' : 'none'
                        }} 
                      />
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          color: (analyticsData?.metrics?.conversion_change || 0) >= 0 ? 'success.main' : 'error.main'
                        }}
                      >
                    {(analyticsData?.metrics?.conversion_change || 0) >= 0 ? '+' : ''}{analyticsData?.metrics?.conversion_change?.toFixed(1) || '0.0'}% vs last period
                      </Typography>
                    </Box>
                  </Paper>
                </Box>

                <Box>
                  <Paper 
                    elevation={0} 
                    sx={{ 
                      p: 2, 
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: 2,
                      height: '100%'
                    }}
                  >
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Customer Acquisition Cost
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                  {`Ksh ${(analyticsData?.metrics?.customer_acquisition_cost ?? 0).toLocaleString()}`}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <TrendingUp 
                        sx={{ 
                          fontSize: 16, 
                          mr: 0.5,
                          color: (analyticsData?.metrics?.cac_change || 0) <= 0 ? 'success.main' : 'error.main',
                          transform: (analyticsData?.metrics?.cac_change || 0) > 0 ? 'rotate(180deg)' : 'none'
                        }} 
                      />
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          color: (analyticsData?.metrics?.cac_change || 0) <= 0 ? 'success.main' : 'error.main'
                        }}
                      >
                    {(analyticsData?.metrics?.cac_change || 0) >= 0 ? '+' : ''}{analyticsData?.metrics?.cac_change?.toFixed(1) || '0.0'}% vs last period
                      </Typography>
                    </Box>
                  </Paper>
                </Box>

                <Box>
                  <Paper 
                    elevation={0} 
                    sx={{ 
                      p: 2, 
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: 2,
                      height: '100%'
                    }}
                  >
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Customer Lifetime Value
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                  {`Ksh ${(analyticsData?.metrics?.customer_lifetime_value ?? 0).toLocaleString()}`}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <TrendingUp 
                        sx={{ 
                          fontSize: 16, 
                          mr: 0.5,
                          color: (analyticsData?.metrics?.clv_change || 0) >= 0 ? 'success.main' : 'error.main',
                          transform: (analyticsData?.metrics?.clv_change || 0) < 0 ? 'rotate(180deg)' : 'none'
                        }} 
                      />
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          color: (analyticsData?.metrics?.clv_change || 0) >= 0 ? 'success.main' : 'error.main'
                        }}
                      >
                    {(analyticsData?.metrics?.clv_change || 0) >= 0 ? '+' : ''}{analyticsData?.metrics?.clv_change?.toFixed(1) || '0.0'}% vs last period
                      </Typography>
                    </Box>
                  </Paper>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
}

/**
 * Properly intergrate the apis
 */
