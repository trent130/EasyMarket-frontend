import { Box, Card, CardContent, Paper, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { TrendingUp } from '@mui/icons-material';
import type { AnalyticsData } from '@/types/common';

interface KeyMetricsProps {
  analyticsData: AnalyticsData | null;
}

export function KeyMetrics({ analyticsData }: KeyMetricsProps) {
  const theme = useTheme();

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" className="font-display" sx={{ mb: 3, fontWeight: 600 }}>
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
              <Typography variant="h4" className="font-mono" sx={{ fontWeight: 700, mb: 1 }}>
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
              <Typography variant="h4" className="font-mono" sx={{ fontWeight: 700, mb: 1 }}>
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
              <Typography variant="h4" className="font-mono" sx={{ fontWeight: 700, mb: 1 }}>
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
              <Typography variant="h4" className="font-mono" sx={{ fontWeight: 700, mb: 1 }}>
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
  );
}
