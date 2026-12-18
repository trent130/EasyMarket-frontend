import { Box, Card, CardContent, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { COLORS } from '../_lib/chartColors';
import type { SalesDataPoint } from '../_lib/types';

interface SalesPerformanceChartProps {
  salesData: SalesDataPoint[];
  hasProfitData: boolean;
}

export function SalesPerformanceChart({ salesData, hasProfitData }: SalesPerformanceChartProps) {
  const theme = useTheme();

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" className="font-display" sx={{ mb: 2, fontWeight: 600 }}>
          Sales Performance
        </Typography>
        <Box sx={{ height: 400 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={salesData}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
              <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
              <XAxis
                dataKey="name"
                tick={{ fill: theme.palette.text.secondary }}
                axisLine={{ stroke: theme.palette.divider }}
              />
              <YAxis
                tick={{ fill: theme.palette.text.secondary }}
                axisLine={{ stroke: theme.palette.divider }}
              />
              <RechartsTooltip
                contentStyle={{
                  backgroundColor: theme.palette.background.paper,
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: theme.shape.borderRadius,
                  color: theme.palette.text.primary
                }}
              />
            <Legend />
              <Line
                type="monotone"
                dataKey="sales"
                stroke={COLORS[0]}
                strokeWidth={2}
                activeDot={{ r: 8 }}
                name="Sales ($)"
              />
              {hasProfitData && (
                <Line
                  type="monotone"
                  dataKey="profit"
                  stroke={COLORS[1]}
                  strokeWidth={2}
                  name="Profit ($)"
                />
              )}
              <Line
                type="monotone"
                dataKey="orders"
                stroke={COLORS[2]}
                strokeWidth={2}
                name="Orders"
              />
          </LineChart>
        </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
}
