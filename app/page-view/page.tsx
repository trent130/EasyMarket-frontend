'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { staticPagesApi } from '@/services/api/staticpages';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';

interface StaticPage {
  id: number;
  title: string;
  slug: string;
  content: string;
  is_published: boolean;
  updated_at: string;
}

function StaticPageContent() {
  const searchParams = useSearchParams();
  const slug = searchParams.get('slug') || 'about';
  
  const [page, setPage] = useState<StaticPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const fetchPage = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await staticPagesApi.getPage(slug);
        setPage(data);
      } catch {
        setError('Failed to load page');
      } finally {
        setLoading(false);
      }
    };

    fetchPage();
  }, [slug, retryKey]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-4">
          <Skeleton className="h-8 w-64 rounded" />
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-3/4 rounded" />
        </div>
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState
          message={error || 'Page not found'}
          onRetry={() => setRetryKey((key) => key + 1)}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-12">
      <article className="prose prose-lg max-w-4xl mx-auto">
        <div className="card-surface rounded-3xl p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Page
          </div>
          <h1 className="mt-4 text-4xl font-semibold text-foreground mb-4 font-display">{page.title}</h1>
          <div className="text-muted-foreground mb-8">
            Last updated: {new Date(page.updated_at).toLocaleDateString()}
          </div>
          <div className="whitespace-pre-wrap text-foreground">{page.content}</div>
        </div>
      </article>
    </div>
  );
}

export default function StaticPage() {
  return (
    <Suspense fallback={
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-4">
          <Skeleton className="h-8 w-64 rounded" />
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-3/4 rounded" />
        </div>
      </div>
    }>
      <StaticPageContent />
    </Suspense>
  );
}
