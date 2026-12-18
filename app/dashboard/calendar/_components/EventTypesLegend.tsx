import { CALENDAR_EVENT_TYPES } from '@/types/calendar';
import { cn } from '@/lib/utils';
import { EVENT_TYPE_STYLES } from '../_lib/calendar';

export function EventTypesLegend() {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
      <h4 className="mb-4 font-display text-lg font-semibold text-foreground">Event types</h4>
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {CALENDAR_EVENT_TYPES.map(({ value, label }) => (
          <div key={value} className="flex items-center space-x-2">
            <div
              className={cn('w-4 h-4 rounded', EVENT_TYPE_STYLES[value].dot)}
              aria-hidden="true"
            />
            <span className="text-sm text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
