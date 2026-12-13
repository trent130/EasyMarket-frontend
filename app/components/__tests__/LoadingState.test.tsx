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

  it('applies explicit grid dimensions inline instead of dynamic classes', () => {
    const { container } = render(<LoadingState variant="skeleton" count={6} rows={2} columns={3} />);
    const status = container.querySelector('[role="status"]') as HTMLElement;
    expect(status.style.gridTemplateRows).toBe('repeat(2, minmax(0px, 1fr))');
    expect(status.style.gridTemplateColumns).toBe('repeat(3, minmax(0px, 1fr))');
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
