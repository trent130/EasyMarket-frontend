import { memo } from 'react';
import { Box, Card, CardContent, Skeleton } from '@mui/material';

export const SectionSkeleton = memo(() => (
  <Card className="h-full rounded-2xl border border-border bg-card shadow-none">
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
