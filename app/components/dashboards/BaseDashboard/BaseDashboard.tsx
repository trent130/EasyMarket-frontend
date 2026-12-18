"use client";

import React, { useMemo } from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';
import { LoadingState } from '@/components/LoadingState';
import { ErrorState } from '@/components/ui/error-state';
import type { BaseDashboardProps } from './types';
import { StatCardComponent, StatCardSkeleton } from './StatCard';
import { QuickActionComponent } from './QuickAction';
import { DashboardSectionCard } from './DashboardSectionCard';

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
      <div className={`flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between ${compactMode ? 'mb-2' : 'mb-3'}`}>
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-semibold tracking-[-0.01em] md:text-3xl">
            {icon}
            {title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>
        {headerActions && <div>{headerActions}</div>}
      </div>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: spacing }}>
        {/* User Info Card */}
        {showUserInfo && userInfoContent && (
          <Card className="rounded-2xl border border-border bg-card shadow-none">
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
          <Card className="rounded-2xl border border-border bg-card shadow-none">
            <CardContent sx={{ p: cardPadding }}>
              <Typography
                variant="h6"
                gutterBottom
                className="font-display"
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
            {sections.map((section, sectionIndex) => (
              <DashboardSectionCard
                key={sectionIndex}
                section={section}
                cardPadding={cardPadding}
              />
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default BaseDashboard;
