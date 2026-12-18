import { memo } from 'react';
import { Avatar, Chip, Typography } from '@mui/material';
import type { RecentItem } from './types';
import { handleActivationKey } from './activation';

export const RecentItemComponent = memo<RecentItem>(({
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
    className={`flex items-center p-3 border border-border rounded-2xl bg-background/70 transition-[background-color,border-color,box-shadow,transform] duration-fast ease-standard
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
        <Typography variant="body2" className="font-mono font-medium text-foreground">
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
