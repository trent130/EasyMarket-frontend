'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { staticPagesApi } from '@/services/api/staticpages';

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

  useEffect(() => {
    const fetchPage = async () => {
      try {
        setLoading(true);
        const data = await staticPagesApi.getPage(slug);
        setPage(data);
      } catch {
        setError('Failed to load page');
      } finally {
        setLoading(false);
      }
    };

    fetchPage();
  }, [slug]);

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-64 bg-muted/70 rounded"></div>
          <div className="h-4 w-full bg-muted/70 rounded"></div>
          <div className="h-4 w-full bg-muted/70 rounded"></div>
          <div className="h-4 w-3/4 bg-muted/70 rounded"></div>
        </div>
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="container mx-auto px-6 py-12">
        <div className="text-center text-destructive">
          {error || 'Page not found'}
        </div>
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
      <div className="container mx-auto px-6 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-64 bg-muted/70 rounded"></div>
          <div className="h-4 w-full bg-muted/70 rounded"></div>
          <div className="h-4 w-full bg-muted/70 rounded"></div>
          <div className="h-4 w-3/4 bg-muted/70 rounded"></div>
        </div>
      </div>
    }>
      <StaticPageContent />
    </Suspense>
  );
}
