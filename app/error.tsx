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
        <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
            <div className="card-surface max-w-lg rounded-2xl p-8 text-center">
                <div className="border-b border-border pb-6">
                    <h2 className="font-display text-2xl font-semibold tracking-[-0.01em] text-foreground sm:text-3xl">Something went wrong</h2>
                    <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
                </div>
                <Button onClick={() => reset()} className="mt-6">
                    Try again
                </Button>
            </div>
        </div>
    );
}
