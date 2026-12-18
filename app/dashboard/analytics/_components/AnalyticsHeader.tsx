import {
  Box,
  Button,
  ButtonGroup,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Tooltip,
} from '@mui/material';
import { Download, Refresh, Sort } from '@mui/icons-material';

interface AnalyticsHeaderProps {
  timeframe: string;
  onTimeframeChange: (timeframe: string) => void;
  sortBy: string;
  onSortByChange: (sortBy: string) => void;
  sortOrder: 'asc' | 'desc';
  onSortOrderChange: (sortOrder: 'asc' | 'desc') => void;
  onRefresh: () => void;
  onExport: () => void;
}

export function AnalyticsHeader({
  timeframe,
  onTimeframeChange,
  sortBy,
  onSortByChange,
  sortOrder,
  onSortOrderChange,
  onRefresh,
  onExport,
}: AnalyticsHeaderProps) {
  return (
    <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-[-0.01em] md:text-3xl">Analytics</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Detailed insights into your business performance
        </p>
      </div>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        {/* Timeframe Selector */}
        <ButtonGroup variant="outlined" size="small">
          <Button
            variant={timeframe === 'week' ? 'contained' : 'outlined'}
            onClick={() => onTimeframeChange('week')}
          >
            Week
          </Button>
          <Button
            variant={timeframe === 'month' ? 'contained' : 'outlined'}
            onClick={() => onTimeframeChange('month')}
          >
            Month
          </Button>
          <Button
            variant={timeframe === 'year' ? 'contained' : 'outlined'}
            onClick={() => onTimeframeChange('year')}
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
            onChange={(e) => onSortByChange(e.target.value)}
          >
            <MenuItem value="sales">Sales</MenuItem>
            <MenuItem value="profit">Profit</MenuItem>
            <MenuItem value="orders">Orders</MenuItem>
          </Select>
        </FormControl>

        <Tooltip title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}>
          <IconButton
            aria-label={`Sort ${sortOrder === 'asc' ? 'descending' : 'ascending'}`}
            onClick={() => onSortOrderChange(sortOrder === 'asc' ? 'desc' : 'asc')}
            sx={{
              transform: sortOrder === 'asc' ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform var(--motion-standard) var(--ease-standard)'
            }}
          >
            <Sort />
          </IconButton>
        </Tooltip>

        <Tooltip title="Refresh Data">
          <IconButton aria-label="Refresh data" onClick={onRefresh}>
            <Refresh />
          </IconButton>
        </Tooltip>

        <Button
          variant="outlined"
          startIcon={<Download />}
          onClick={onExport}
          size="small"
        >
          Export
        </Button>
      </Box>
    </div>
  );
}
