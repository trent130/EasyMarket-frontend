import type { ReactNode } from 'react';

export interface StatCard {
  title: string;
  value: string | number;
  icon: ReactNode;
  color: string;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  subtitle?: string;
  tooltip?: string;
  onClick?: () => void;
  loading?: boolean;
}

export interface QuickAction {
  title: string;
  description: string;
  icon: ReactNode;
  action: () => void;
  color: string;
  disabled?: boolean;
  badge?: string | number;
}

export interface RecentItem {
  id?: number | string;
  title?: string;
  subtitle?: string;
  date?: string;
  status?: string;
  amount?: number;
  imageUrl?: string;
  type?: string;
  onClick?: () => void;
}

export interface DashboardSection {
  title: string;
  items: RecentItem[];
  emptyMessage: string;
  viewAllAction?: () => void;
  viewAllLabel?: string;
  loading?: boolean;
  icon?: ReactNode;
  maxItems?: number;
}

export interface BaseDashboardProps {
  // Header
  title: string;
  subtitle: string;
  icon: ReactNode;
  headerActions?: ReactNode;

  // Loading state
  loading?: boolean;

  // Stats
  statCards: StatCard[];
  statsLoading?: boolean;

  // Quick actions
  quickActions: QuickAction[];
  showQuickActions?: boolean;

  // Additional sections
  sections?: DashboardSection[];

  // Custom content
  customContent?: ReactNode;

  // User info (optional)
  showUserInfo?: boolean;
  userInfoContent?: ReactNode;

  // Layout options
  maxWidth?: string | number;
  compactMode?: boolean;

  // Error handling
  error?: string | null;
  onRetry?: () => void;
}
