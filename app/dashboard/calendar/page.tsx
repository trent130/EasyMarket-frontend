"use client";

import { CalendarDays } from 'lucide-react';
import { AuthenticatedOnly } from '@/components/RoleGuard';
import { EmptyState } from '@/components/ui/empty-state';
import { useCalendarPage } from './_hooks/useCalendarPage';
import { CalendarHeader } from './_components/CalendarHeader';
import { CalendarGrid } from './_components/CalendarGrid';
import { EventTypesLegend } from './_components/EventTypesLegend';
import { EventDialog } from './_components/EventDialog';

export default function CalendarPage() {
  const calendar = useCalendarPage();

  return (
    <AuthenticatedOnly>
    <div className="space-y-6">
        <CalendarHeader calendar={calendar} />

        <CalendarGrid calendar={calendar} />

        {!calendar.isLoading && !calendar.error && calendar.monthEvents.length === 0 && (
            <div className="rounded-2xl border border-border bg-card">
                <EmptyState
                    icon={CalendarDays}
                    title="No events this month"
                    description="Click any day in the grid to add an event, or start with today."
                    actionLabel="Add event"
                    onAction={() => calendar.openCreateDialog(calendar.defaultCreateDate())}
                />
            </div>
        )}

        <EventTypesLegend />

        <EventDialog calendar={calendar} />
    </div>
    </AuthenticatedOnly>
  );
}
