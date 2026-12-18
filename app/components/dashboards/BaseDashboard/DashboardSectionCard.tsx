import { Box, Button, Card, CardContent, Typography } from '@mui/material';
import { Inbox } from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state';
import type { DashboardSection } from './types';
import { RecentItemComponent } from './RecentItem';

interface DashboardSectionCardProps {
  section: DashboardSection;
  cardPadding: number;
}

export function DashboardSectionCard({ section, cardPadding }: DashboardSectionCardProps) {
  const displayItems = section.maxItems
    ? section.items.slice(0, section.maxItems)
    : section.items;

  return (
    <Card className="rounded-2xl border border-border bg-card shadow-none" sx={{ height: '100%' }}>
      <CardContent sx={{ p: cardPadding }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {section.icon}
            <Typography variant="h6" className="font-display" sx={{ fontWeight: 600 }}>
              {section.title}
            </Typography>
          </Box>
          {section.viewAllAction && (
            <Button
              size="small"
              onClick={section.viewAllAction}
              sx={{ textTransform: 'none' }}
            >
              {section.viewAllLabel || 'View All'}
            </Button>
          )}
        </Box>
        {displayItems.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="Nothing here yet"
            description={section.emptyMessage}
          />
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {displayItems.map((item, index) => (
              <RecentItemComponent key={item.id || index} {...item} />
            ))}
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
