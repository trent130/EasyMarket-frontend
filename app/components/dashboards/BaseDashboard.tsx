"use client";

import React, { memo, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Avatar,
  Skeleton,
  Tooltip,
} from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Inbox } from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';

// ============================================================================
// Type Definitions
// ============================================================================

export interface StatCard {
  title: string;
  value: string | number;
  icon: React.ReactNode;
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
  icon: React.ReactNode;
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
  icon?: React.ReactNode;
  maxItems?: number;
}

export interface BaseDashboardProps {
  // Header
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  headerActions?: React.ReactNode;
  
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
  customContent?: React.ReactNode;
  
  // User info (optional)
  showUserInfo?: boolean;
  userInfoContent?: React.ReactNode;
  
  // Layout options
  maxWidth?: string | number;
  compactMode?: boolean;
  
  // Error handling
  error?: string | null;
  onRetry?: () => void;
}

// ============================================================================
// Sub-components (Memoized for performance)
// ============================================================================

/** Enter/Space activation for containers that carry role="button". */
const handleActivationKey =
  (onActivate?: () => void) =>
  (event: React.KeyboardEvent<HTMLElement>) => {
    if (!onActivate) return;
    // Ignore keys bubbling from nested interactive elements.
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onActivate();
    }
  };

const StatCardSkeleton = memo(() => (
  <Card className="card-surface" sx={{ height: '100%' }}>
    <CardContent sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="text" width="60%" height={20} />
          <Skeleton variant="text" width="40%" height={40} sx={{ mt: 1 }} />
          <Skeleton variant="text" width="30%" height={16} sx={{ mt: 0.5 }} />
        </Box>
        <Skeleton variant="circular" width={56} height={56} />
      </Box>
    </CardContent>
  </Card>
));
StatCardSkeleton.displayName = 'StatCardSkeleton';

const StatCardComponent = memo<StatCard>(({ 
  title, 
  value, 
  icon, 
  color, 
  change, 
  changeType = 'neutral',
  subtitle, 
  tooltip,
  onClick,
  loading 
}) => {
  const changeColor = useMemo(() => {
    switch (changeType) {
      case 'positive': return 'success.main';
      case 'negative': return 'error.main';
      default: return 'text.secondary';
    }
  }, [changeType]);

  if (loading) return <StatCardSkeleton />;

  return (
    <Card
      className={`card-surface ${
        onClick
          ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
          : ''
      }`}
      sx={{
        height: '100%',
        transition:
          'transform var(--motion-standard) var(--ease-standard), box-shadow var(--motion-standard) var(--ease-standard)',
        cursor: onClick ? 'pointer' : 'default',
        '@media (hover: hover) and (pointer: fine)': {
          '&:hover': {
            transform: onClick ? 'translateY(-2px)' : 'none',
          },
        },
      }}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? handleActivationKey(onClick) : undefined}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography 
                color="text.secondary" 
                variant="body2" 
                sx={{ fontWeight: 500 }}
                noWrap
              >
                {title}
              </Typography>
              {tooltip && (
                <Tooltip title={tooltip} arrow placement="top">
                  <InfoOutlinedIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                </Tooltip>
              )}
            </Box>
            <Typography 
              variant="h4" 
              sx={{ fontWeight: 700, mt: 1 }}
              noWrap
            >
              {value}
            </Typography>
            {change && (
              <Typography 
                variant="body2" 
                sx={{ color: changeColor, mt: 0.5, fontWeight: 500 }}
              >
                {change}
              </Typography>
            )}
            {subtitle && (
              <Typography 
                variant="caption" 
                color="text.secondary"
                sx={{ display: 'block', mt: 0.5 }}
                noWrap
              >
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box 
            sx={{ 
              p: 2, 
              borderRadius: '50%', 
              bgcolor: `${color}.light`, 
              color: `${color}.main`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
});
StatCardComponent.displayName = 'StatCardComponent';

const QuickActionComponent = memo<QuickAction>(({ 
  title, 
  description, 
  icon, 
  action, 
  color, 
  disabled = false,
  badge 
}) => (
  <button
    onClick={action}
    disabled={disabled}
    className={`w-full p-6 text-left border border-border rounded-2xl transition-[background-color,border-color,box-shadow,transform] duration-standard ease-standard bg-card relative
      ${disabled
        ? 'opacity-50 cursor-not-allowed'
        : 'hover:border-primary/40 hover:bg-accent/40 cursor-pointer active:scale-[0.98]'
      }`}
  >
    {badge && (
      <Box 
        sx={{ 
          position: 'absolute', 
          top: 8, 
          right: 8,
          minWidth: 20,
          height: 20,
          borderRadius: '10px',
          bgcolor: 'error.main',
          color: 'hsl(var(--destructive-foreground))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: 0.75,
          fontSize: '0.75rem',
          fontWeight: 600,
        }}
      >
        {badge}
      </Box>
    )}
    <div className={`inline-flex p-3 rounded-lg ${color} mb-3`}>
      {icon}
    </div>
    <Typography variant="body1" className="font-semibold text-foreground mb-1">
      {title}
    </Typography>
    <Typography variant="body2" className="text-muted-foreground">
      {description}
    </Typography>
  </button>
));
QuickActionComponent.displayName = 'QuickActionComponent';

const RecentItemComponent = memo<RecentItem>(({ 
  imageUrl, 
  title, 
  subtitle, 
  date, 
  status, 
  amount, 
  type,
  onClick 
}) => (
  <div
    className={`flex items-center p-3 border border-border rounded-2xl bg-background/70 transition-[background-color,border-color,box-shadow,transform] duration-standard ease-standard
      ${onClick ? 'hover:border-primary/40 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring' : ''}`}
    onClick={onClick}
    role={onClick ? 'button' : undefined}
    tabIndex={onClick ? 0 : undefined}
    onKeyDown={onClick ? handleActivationKey(onClick) : undefined}
  >
    {imageUrl && (
      <Avatar
        src={imageUrl}
        alt={title}
        sx={{ mr: 2, width: 40, height: 40 }}
      />
    )}
    <div className="flex-1 min-w-0">
      <Typography variant="body2" className="font-medium text-foreground" noWrap>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="caption" className="text-muted-foreground block" noWrap>
          {subtitle}
        </Typography>
      )}
      {date && (
        <Typography variant="caption" className="text-muted-foreground block">
          {new Date(date).toLocaleDateString()}
        </Typography>
      )}
    </div>
    <div className="text-right ml-2 flex-shrink-0">
      {status && (
        <Chip
          label={status}
          size="small"
          color={
            status === 'delivered' || status === 'completed' ? 'success' : 
            status === 'pending' ? 'warning' :
            status === 'cancelled' ? 'error' :
            'default'
          }
          sx={{ mb: amount || type ? 0.5 : 0 }}
        />
      )}
      {amount !== undefined && Number.isFinite(amount) && (
        <Typography variant="body2" className="font-medium text-foreground">
          Ksh {amount.toLocaleString()}
        </Typography>
      )}
      {type && (
        <Chip
          label={type}
          size="small"
          color={type === 'exam' ? 'error' : 'default'}
        />
      )}
    </div>
  </div>
));
RecentItemComponent.displayName = 'RecentItemComponent';

const SectionSkeleton = memo(() => (
  <Card className="card-surface h-full">
    <CardContent className="p-6">
      <Skeleton variant="text" width="40%" height={32} sx={{ mb: 3 }} />
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Box key={i} className="flex items-center p-3 border border-border rounded-2xl">
            <Skeleton variant="circular" width={40} height={40} sx={{ mr: 2 }} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="60%" height={20} />
              <Skeleton variant="text" width="40%" height={16} />
            </Box>
            <Skeleton variant="rectangular" width={60} height={24} sx={{ borderRadius: 1 }} />
          </Box>
        ))}
      </div>
    </CardContent>
  </Card>
));
SectionSkeleton.displayName = 'SectionSkeleton';

// ============================================================================
// Main Component
// ============================================================================

export const BaseDashboard: React.FC<BaseDashboardProps> = ({
  title,
  subtitle,
  icon,
  headerActions,
  loading = false,
  statCards,
  statsLoading = false,
  quickActions,
  showQuickActions = true,
  sections = [],
  customContent,
  showUserInfo = false,
  userInfoContent,
  maxWidth = '100%',
  compactMode = false,
  error = null,
  onRetry,
}) => {
  // const router = useRouter();
  // const { user } = useAuth();

  // Memoize spacing based on compact mode
  const spacing = useMemo(() => compactMode ? 1 : 1.5, [compactMode]);
  const cardPadding = useMemo(() => compactMode ? 2 : 3, [compactMode]);

  // Show a content skeleton on initial load
  if (loading) {
    return (
      <Box sx={{ width: '100%', maxWidth }}>
        <LoadingState
          variant="skeleton"
          count={6}
          className="min-h-[400px] flex-col gap-3"
          aria-label="Loading dashboard"
        />
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Box sx={{ width: '100%', maxWidth }}>
        <ErrorState title="Could not load dashboard" message={error} onRetry={onRetry} />
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', maxWidth, px: 0 }}>
      <Box className="card-surface" sx={{ mb: compactMode ? 2 : 3, p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="overline" color="text.secondary">
              Dashboard
            </Typography>
            <Typography
              variant={compactMode ? 'subtitle1' : 'h6'}
              gutterBottom
              sx={{ display: 'flex', alignItems: 'center', fontWeight: 600 }}
            >
              {icon}
              <Box component="span" sx={{ ml: 2 }}>
                {title}
              </Box>
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {subtitle}
            </Typography>
          </Box>
          {headerActions && <Box>{headerActions}</Box>}
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: spacing }}>
        {/* User Info Card */}
        {showUserInfo && userInfoContent && (
          <Card className="card-surface">
            <CardContent sx={{ p: cardPadding }}>{userInfoContent}</CardContent>
          </Card>
        )}

        {/* Statistics Cards */}
        <Box 
          sx={{ 
            display: 'grid', 
            gridTemplateColumns: { 
              xs: '1fr', 
              sm: 'repeat(2, 1fr)', 
              md: statCards.length >= 4 ? 'repeat(4, 1fr)' : `repeat(${statCards.length}, 1fr)` 
            }, 
            gap: spacing, 
            width: '100%' 
          }}
        >
          {statsLoading ? (
            Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
          ) : (
            statCards.map((card, index) => (
              <StatCardComponent key={index} {...card} />
            ))
          )}
        </Box>

        {/* Quick Actions */}
        {showQuickActions && quickActions.length > 0 && (
          <Card className="card-surface">
            <CardContent sx={{ p: cardPadding }}>
              <Typography 
                variant="h6" 
                gutterBottom 
                sx={{ fontWeight: 600, mb: compactMode ? 2 : 3 }}
              >
                Quick Actions
              </Typography>
              <Box 
                sx={{ 
                  display: 'grid', 
                  gridTemplateColumns: { 
                    xs: '1fr', 
                    sm: quickActions.length >= 2 ? 'repeat(2, 1fr)' : '1fr',
                    md: quickActions.length >= 3 ? 'repeat(3, 1fr)' : `repeat(${quickActions.length}, 1fr)` 
                  }, 
                  gap: spacing, 
                  width: '100%' 
                }}
              >
                {quickActions.map((action, index) => (
                  <QuickActionComponent key={index} {...action} />
                ))}
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Custom Content */}
        {customContent && <Box>{customContent}</Box>}

        {/* Dynamic Sections */}
        {sections.length > 0 && (
          <Box 
            sx={{ 
              display: 'grid', 
              gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, 
              gap: spacing, 
              width: '100%' 
            }}
          >
            {sections.map((section, sectionIndex) => {
              const displayItems = section.maxItems 
                ? section.items.slice(0, section.maxItems) 
                : section.items;

              return (
                <Card key={sectionIndex} className="card-surface" sx={{ height: '100%' }}>
                  <CardContent sx={{ p: cardPadding }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {section.icon}
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                          {section.title}
                        </Typography>
                      </Box>
                      {section.viewAllAction && (
                        <Button
                          size="small"
                          onClick={section.viewAllAction}
                          sx={{ textTransform: 'none' }}
                        >
                          {section.viewAllLabel || 'View All'}
                        </Button>
                      )}
                    </Box>
                    {displayItems.length === 0 ? (
                      <EmptyState
                        icon={Inbox}
                        title="Nothing here yet"
                        description={section.emptyMessage}
                      />
                    ) : (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        {displayItems.map((item, index) => (
                          <RecentItemComponent key={item.id || index} {...item} />
                        ))}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default BaseDashboard;
