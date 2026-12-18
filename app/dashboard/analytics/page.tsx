"use client";

import { Box, Card, CardContent } from '@mui/material';
import { AdminOnly } from '@/components/RoleGuard';
import { LoadingState } from '@/components/LoadingState';
import { ErrorState } from '@/components/ui/error-state';
import { useAnalyticsData } from './_hooks/useAnalyticsData';
import { AnalyticsHeader } from './_components/AnalyticsHeader';
import { SalesPerformanceChart } from './_components/SalesPerformanceChart';
import { CategoryBreakdownChart } from './_components/CategoryBreakdownChart';
import { CustomerBreakdownChart } from './_components/CustomerBreakdownChart';
import { KeyMetrics } from './_components/KeyMetrics';

export default function Analytics() {
  return (
    <AdminOnly>
      <AnalyticsContent />
    </AdminOnly>
  );
}

function AnalyticsContent() {
  const {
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
  } = useAnalyticsData();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <AnalyticsHeader
        timeframe={timeframe}
        onTimeframeChange={setTimeframe}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        sortOrder={sortOrder}
        onSortOrderChange={setSortOrder}
        onRefresh={fetchAnalyticsData}
        onExport={handleExport}
      />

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
          <SalesPerformanceChart salesData={salesData} hasProfitData={hasProfitData} />

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 3, mb: 3 }}>
            {/* Product Categories */}
            <CategoryBreakdownChart categoryData={categoryData} />

            {/* Customer Breakdown */}
            <CustomerBreakdownChart customerData={customerData} />
          </Box>

          {/* Key Metrics */}
          <KeyMetrics analyticsData={analyticsData} />
        </>
      )}
    </Box>
  );
}

/**
 * Properly intergrate the apis
 */
