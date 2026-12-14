import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getEvents: vi.fn(),
}));

vi.mock('@/components/RoleGuard', () => ({
  AuthenticatedOnly: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/services/api/calendarApi', () => ({
  calendarApi: {
    getEvents: mocks.getEvents,
    createEvent: vi.fn(),
    updateEvent: vi.fn(),
    deleteEvent: vi.fn(),
  },
}));

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

import CalendarPage from '../page';

// vitest globals are disabled, so RTL cannot auto-register cleanup.
afterEach(cleanup);

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getEvents.mockResolvedValue([]);
});

describe('CalendarPage', () => {
  it('refetches when Today is clicked while already on the current month', async () => {
    render(<CalendarPage />);

    await waitFor(() => expect(mocks.getEvents).toHaveBeenCalledTimes(1), { timeout: 3000 });
    await screen.findByText('No events this month', undefined, { timeout: 3000 });

    fireEvent.click(screen.getByRole('button', { name: 'Today' }));

    // Same month, so the fetch effect does not re-run: goToToday must
    // refresh explicitly instead of leaving the skeleton up forever.
    await waitFor(() => expect(mocks.getEvents).toHaveBeenCalledTimes(2), { timeout: 3000 });
    await screen.findByText('No events this month', undefined, { timeout: 3000 });
  });
});
