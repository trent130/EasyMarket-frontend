import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LoadingState } from '../LoadingState';

describe('LoadingState', () => {
  it('renders an accessible spinner by default', () => {
    render(<LoadingState />);
    const status = screen.getByRole('status');

    expect(status.getAttribute('aria-label')).toBe('Loading');
    expect(status.getAttribute('aria-live')).toBe('polite');
  });

  it('renders the requested number of skeleton blocks', () => {
    const { container } = render(<LoadingState variant="skeleton" count={3} />);
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(3);
  });

  it('renders a progress bar with a custom label', () => {
    render(<LoadingState variant="progress" aria-label="Uploading" />);
    expect(screen.getByRole('progressbar').getAttribute('aria-label')).toBe(
      'Uploading'
    );
  });

  it('applies the size class to the spinner', () => {
    const { container } = render(<LoadingState size="lg" />);
    expect(container.querySelector('.h-12')).not.toBeNull();
  });
});
