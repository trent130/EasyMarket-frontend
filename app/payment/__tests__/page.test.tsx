import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import PaymentIndexPage from '../page';

describe('PaymentIndexPage', () => {
  it('renders a payment landing page instead of the 404 route', () => {
    render(<PaymentIndexPage />);

    expect(screen.getByRole('heading', { name: 'Payments' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'View my orders' }).getAttribute('href')).toBe(
      '/dashboard/orders'
    );
    expect(screen.getByRole('link', { name: 'Continue shopping' }).getAttribute('href')).toBe(
      '/product'
    );
  });
});
