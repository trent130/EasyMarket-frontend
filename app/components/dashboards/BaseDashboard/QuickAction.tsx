import { memo } from 'react';
import { Box, Typography } from '@mui/material';
import type { QuickAction } from './types';

export const QuickActionComponent = memo<QuickAction>(({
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
    className={`w-full p-6 text-left border border-border rounded-2xl transition-[background-color,border-color,box-shadow,transform] duration-fast ease-standard bg-card relative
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
