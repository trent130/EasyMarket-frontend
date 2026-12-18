import { memo, useMemo } from 'react';
import { Box, Card, CardContent, Skeleton, Tooltip, Typography } from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import type { StatCard } from './types';
import { handleActivationKey } from './activation';

export const StatCardSkeleton = memo(() => (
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

export const StatCardComponent = memo<StatCard>(({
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
          ? 'cursor-pointer transition-colors duration-fast ease-standard hover:border-primary/40 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
          : ''
      }`}
      sx={{ height: '100%' }}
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
              className="font-mono"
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
