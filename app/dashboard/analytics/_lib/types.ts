import type { AnalyticsData } from '@/types/common';

export type SalesDataPoint = AnalyticsData['sales_data'][number];
export type CategoryDataPoint = AnalyticsData['category_data'][number];
export type CustomerDataPoint = AnalyticsData['customer_data'][number];
