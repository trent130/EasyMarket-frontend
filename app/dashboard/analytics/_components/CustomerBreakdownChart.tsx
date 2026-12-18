import { Box, Card, CardContent, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { COLORS } from '../_lib/chartColors';
import type { CustomerDataPoint } from '../_lib/types';

interface CustomerBreakdownChartProps {
  customerData: CustomerDataPoint[];
}

export function CustomerBreakdownChart({ customerData }: CustomerBreakdownChartProps) {
  const theme = useTheme();

  return (
    <Box>
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Typography variant="h6" className="font-display" sx={{ mb: 2, fontWeight: 600 }}>
            Customer Breakdown
          </Typography>
          <Box sx={{ height: 300 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={customerData}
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
                <Bar dataKey="value" name="Customers (%)" fill={COLORS[0]}>
              {customerData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
