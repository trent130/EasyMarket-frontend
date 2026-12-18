import { Plus } from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { ErrorState } from '@/components/ui/error-state';
import { cn } from '@/lib/utils';
import { EVENT_TYPE_STYLES, WEEKDAY_LABELS, formatDateKey, toDateKey } from '../_lib/calendar';
import type { CalendarState } from '../_hooks/useCalendarPage';

interface CalendarGridProps {
  calendar: CalendarState;
}

export function CalendarGrid({ calendar }: CalendarGridProps) {
  const {
    year,
    month,
    isLoading,
    error,
    fetchEvents,
    eventsByDate,
    daysInMonth,
    firstDayOfMonth,
    totalCells,
    todayKey,
    openCreateDialog,
    openEditDialog,
  } = calendar;

  return (
    <div className="card-surface rounded-2xl overflow-hidden">
      {isLoading ? (
        <div className="p-6">
          <LoadingState
            variant="skeleton"
            count={5}
            className="flex-col"
            aria-label="Loading calendar events"
          />
        </div>
      ) : error ? (
        <div className="p-6">
          <ErrorState
            title="Could not load events"
            message={error}
            onRetry={() => void fetchEvents()}
          />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-7 gap-px bg-border">
            {WEEKDAY_LABELS.map((day) => (
              <div
                key={day}
                className="bg-muted py-2 text-center text-xs sm:text-sm font-semibold text-muted-foreground"
              >
                <span className="sm:hidden">{day.slice(0, 1)}</span>
                <span className="hidden sm:inline">{day}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-px bg-border">
            {Array.from({ length: totalCells }, (_, index) => {
              const dayNumber = index - firstDayOfMonth + 1;
              const isCurrentMonth = dayNumber > 0 && dayNumber <= daysInMonth;
              if (!isCurrentMonth) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="min-h-[88px] sm:min-h-[120px] bg-muted/50 p-1 sm:p-2"
                  />
                );
              }

              const dateKey = toDateKey(new Date(year, month, dayNumber));
              const dayEvents = eventsByDate.get(dateKey) ?? [];
              const isToday = dateKey === todayKey;

              return (
                <div
                  key={dateKey}
                  role="button"
                  tabIndex={0}
                  aria-label={`Add event on ${formatDateKey(dateKey)}`}
                  onClick={() => openCreateDialog(dateKey)}
                  onKeyDown={(event) => {
                    // Nested buttons (add, event chips) handle their own keys.
                    if (event.target !== event.currentTarget) return;
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      openCreateDialog(dateKey);
                    }
                  }}
                  className="group relative min-h-[88px] sm:min-h-[120px] cursor-pointer bg-card p-1 sm:p-2 text-card-foreground transition-colors duration-fast ease-standard hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={cn(
                        'inline-flex h-5 w-5 items-center justify-center rounded-full text-xs sm:text-sm text-muted-foreground',
                        isToday && 'bg-primary font-semibold text-primary-foreground'
                      )}
                    >
                      {dayNumber}
                    </span>
                    <button
                      type="button"
                      aria-label={`Add event on ${formatDateKey(dateKey)}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        openCreateDialog(dateKey);
                      }}
                      className="rounded-sm p-0.5 text-muted-foreground opacity-100 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-1 space-y-1">
                    {dayEvents.map((calendarEvent) => (
                      <button
                        key={calendarEvent.id}
                        type="button"
                        title={`${calendarEvent.title}\n${calendarEvent.description}`}
                        onClick={(clickEvent) => {
                          clickEvent.stopPropagation();
                          openEditDialog(calendarEvent);
                        }}
                        className={cn(
                          'block w-full truncate rounded border px-1 py-0.5 text-left text-[10px] sm:text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          EVENT_TYPE_STYLES[calendarEvent.event_type]?.chip ??
                            EVENT_TYPE_STYLES.other.chip
                        )}
                      >
                        {calendarEvent.title}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
