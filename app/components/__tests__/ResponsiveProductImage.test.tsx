import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

// Vitest runs without globals, so RTL cannot register its automatic cleanup.
afterEach(cleanup);

// next/image needs the Next.js runtime; a plain img keeps the test focused on
// the viewer's dialog behaviour.
vi.mock('next/image', () => ({
  default: ({
    fill,
    priority,
    alt,
    ...props
  }: React.ImgHTMLAttributes<HTMLImageElement> & {
    fill?: boolean;
    priority?: boolean;
  }) => {
    void fill;
    void priority;
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt={alt ?? ''} {...props} />;
  },
}));

import { ResponsiveProductImage } from '../Product/ResponsiveProductImage';

function renderViewer() {
  render(<ResponsiveProductImage src="/product.jpg" alt="Vintage lamp" />);
  const trigger = screen.getByRole('button', {
    name: 'View larger image: Vintage lamp',
  });
  return { trigger };
}

describe('ResponsiveProductImage', () => {
  it('exposes the image as a keyboard-operable dialog trigger', () => {
    const { trigger } = renderViewer();

    expect(trigger.tagName).toBe('BUTTON');
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens the enlarged image in a labelled dialog', () => {
    const { trigger } = renderViewer();

    fireEvent.click(trigger);

    expect(screen.getByRole('dialog', { name: 'Vintage lamp' })).toBeTruthy();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getAllByAltText('Vintage lamp')).toHaveLength(2);
  });

  it('closes with Escape and returns focus to the trigger', async () => {
    const { trigger } = renderViewer();
    fireEvent.click(trigger);

    fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it('closes from the dialog close button', async () => {
    const { trigger } = renderViewer();
    fireEvent.click(trigger);

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('falls back to the placeholder image and generic alt text', () => {
    render(<ResponsiveProductImage src="" alt="" />);

    expect(
      screen.getByRole('button', { name: 'View larger image: Product image' })
    ).toBeTruthy();
    expect(screen.getByAltText('Product image').getAttribute('src')).toBe(
      '/placeholder.jpg'
    );
  });
});
