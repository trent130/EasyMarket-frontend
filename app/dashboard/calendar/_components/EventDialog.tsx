import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { CALENDAR_EVENT_TYPES, type CalendarEventType } from '@/types/calendar';
import { formatDateKey } from '../_lib/calendar';
import type { CalendarState } from '../_hooks/useCalendarPage';

interface EventDialogProps {
  calendar: CalendarState;
}

export function EventDialog({ calendar }: EventDialogProps) {
  const {
    dialogOpen,
    setDialogOpen,
    closeDialog,
    editingEvent,
    form,
    setForm,
    isSaving,
    confirmDelete,
    handleSubmit,
    handleDelete,
  } = calendar;

  return (
    <Dialog
      open={dialogOpen}
      onOpenChange={(open) => {
        if (!open) closeDialog();
        else setDialogOpen(true);
      }}
    >
      <DialogContent className="w-[calc(100%-2rem)] max-w-lg">
        <DialogHeader>
          <DialogTitle>{editingEvent ? 'Edit event' : 'New event'}</DialogTitle>
          <DialogDescription>
            {editingEvent
              ? `Update or delete the event on ${formatDateKey(form.date)}.`
              : 'Add an event to the calendar.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="event-title">Title</Label>
            <Input
              id="event-title"
              value={form.title}
              maxLength={120}
              required
              placeholder="e.g. Textbook sale"
              onChange={(event) =>
                setForm((previous) => ({ ...previous, title: event.target.value }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="event-date">Date</Label>
            <Input
              id="event-date"
              type="date"
              value={form.date}
              required
              onChange={(event) =>
                setForm((previous) => ({ ...previous, date: event.target.value }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="event-type">Event type</Label>
            <Select
              value={form.event_type}
              onValueChange={(value) =>
                setForm((previous) => ({
                  ...previous,
                  event_type: value as CalendarEventType,
                }))
              }
            >
              <SelectTrigger id="event-type">
                <SelectValue placeholder="Select a type" />
              </SelectTrigger>
              <SelectContent>
                {CALENDAR_EVENT_TYPES.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="event-description">Description</Label>
            <Textarea
              id="event-description"
              value={form.description}
              placeholder="Optional details about this event…"
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  description: event.target.value,
                }))
              }
            />
          </div>

          <DialogFooter className="gap-2 pt-2">
            {editingEvent && (
              <Button
                type="button"
                variant="destructive"
                onClick={() => void handleDelete()}
                disabled={isSaving}
                className="sm:mr-auto"
              >
                {confirmDelete ? 'Confirm delete' : 'Delete'}
              </Button>
            )}
            <Button type="button" variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Saving…' : editingEvent ? 'Save changes' : 'Create event'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
