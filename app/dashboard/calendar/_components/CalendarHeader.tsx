import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MONTH_NAMES } from '../_lib/calendar';
import type { CalendarState } from '../_hooks/useCalendarPage';

interface CalendarHeaderProps {
  calendar: CalendarState;
}

export function CalendarHeader({ calendar }: CalendarHeaderProps) {
  const { year, month, goToToday, goToMonth, openCreateDialog, defaultCreateDate } = calendar;

  return (
    <div className="flex flex-col gap-4 border-b border-border pb-6 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-[-0.01em] md:text-3xl">
          Calendar
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Events overview</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <Button variant="outline" size="sm" onClick={goToToday}>
          Today
        </Button>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous month"
            onClick={() => goToMonth(-1)}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h3 className="min-w-[9.5rem] text-center text-base font-medium text-foreground">
            {MONTH_NAMES[month] ?? ''} {year}
          </h3>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next month"
            onClick={() => goToMonth(1)}
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
        <Button size="sm" onClick={() => openCreateDialog(defaultCreateDate())}>
          <Plus className="mr-1 h-4 w-4" />
          New event
        </Button>
      </div>
    </div>
  );
}
