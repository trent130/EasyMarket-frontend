'use client';

import { useEffect } from 'react';
import { Button } from './components/ui/button';

export default function GlobalErrorBoundary({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Log the error to an error reporting service
        console.error('Global Error:', error);
    }, [error]);

    return (
        <div className="min-h-[100dvh] bg-background flex items-center justify-center px-4">
            <div className="card-surface rounded-3xl p-8 text-center max-w-lg">
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Error
                </div>
                <h2 className="mt-4 text-2xl font-semibold text-foreground font-display">Something went wrong</h2>
                <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
                <Button onClick={() => reset()} className="mt-6">
                    Try again
                </Button>
            </div>
        </div>
    );
}
