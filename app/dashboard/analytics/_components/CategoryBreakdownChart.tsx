import { Box, Card, CardContent, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from 'recharts';
import { COLORS } from '../_lib/chartColors';
import type { CategoryDataPoint } from '../_lib/types';

interface CategoryBreakdownChartProps {
  categoryData: CategoryDataPoint[];
}

export function CategoryBreakdownChart({ categoryData }: CategoryBreakdownChartProps) {
  const theme = useTheme();

  return (
    <Box>
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Typography variant="h6" className="font-display" sx={{ mb: 2, fontWeight: 600 }}>
            Sales by Category
          </Typography>
          <Box sx={{ height: 300 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={categoryData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
                  fill={COLORS[0]}
              dataKey="value"
            >
              {categoryData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
                <RechartsTooltip
                  formatter={(value) => `${value}%`}
                  contentStyle={{
                    backgroundColor: theme.palette.background.paper,
                    border: `1px solid ${theme.palette.divider}`,
                    borderRadius: theme.shape.borderRadius,
                    color: theme.palette.text.primary
                  }}
                />
          </PieChart>
        </ResponsiveContainer>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
