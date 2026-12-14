"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import {
  Search,
  Bookmark,
  BookmarkBorder,
  Share,
  Message
} from '@mui/icons-material';
import { BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { textbookExchangeApi } from '@/services/api/textbook-exchange';
import { transformProduct } from '@/services/api/marketplace';
import { messagesApi } from '@/services/api/messages';
import { useAppContext } from '@/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { TextbookSearchParams } from '@/types/common';
import { buildProductShareUrl, isViewerSeller, shareProduct } from '@/utils/cardActions';
import Image from 'next/image';
import { AddProductButton } from '@/components/Product/addProductButton';
import { LoadingState } from '@/components/LoadingState';
import { AuthenticatedOnly } from '@/components/RoleGuard';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Button } from '@/components/ui/button';

const TEXTBOOKS_PER_PAGE = 12;

/**
 * Shape returned by ProductListSerializer for /marketplace/textbooks/search/.
 * The endpoint returns the raw DRF payload (snake_case), not the normalised
 * frontend Product type.
 */
interface TextbookListing {
  id: number;
  title: string;
  slug: string;
  price: string | number;
  category: number;
  category_name: string | null;
  image_url: string | null;
  student: number;
  student_name: string | null;
  /** CustomUser id of the seller, used for the Contact action. */
  seller_user_id?: string | null;
  average_rating: number;
  is_wishlisted: boolean;
  available_stock: number;
  condition: string;
  created_at: string;
  total_sales: number;
  has_variants: boolean;
}

const CONDITION_STYLES: Record<string, { label: string; className: string }> = {
  new: {
    label: 'New',
    className: 'bg-success/20 text-success border border-success/30'
  },
  like_new: {
    label: 'Like New',
    className: 'bg-info/20 text-info border border-info/30'
  },
  good: {
    label: 'Good',
    className: 'bg-warning/20 text-warning border border-warning/30'
  },
  fair: {
    label: 'Fair',
    className: 'bg-destructive/10 text-destructive border border-destructive/30'
  }
};

const getConditionBadge = (condition: string) =>
  CONDITION_STYLES[condition] ?? {
    label: condition || 'Not specified',
    className: 'bg-muted text-muted-foreground border border-border'
  };

export default function TextbookExchange() {
  const [textbooks, setTextbooks] = useState<TextbookListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [exchangeFilter, setExchangeFilter] = useState('all');
  const [ordering, setOrdering] = useState('-created_at');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [contactingId, setContactingId] = useState<number | null>(null);
  const [savingIds, setSavingIds] = useState<number[]>([]);
  const savingRef = useRef<Set<number>>(new Set());
  const router = useRouter();
  const { user } = useAuth();
  const { addToWishlist, removeFromWishlist } = useAppContext();

  // Debounce the search box so we don't hit the API on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => setSearchTerm(searchInput), 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchTextbooks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: TextbookSearchParams = {
        search: searchTerm || undefined,
        subject: subjectFilter === 'all' ? undefined : subjectFilter,
        exchangeOption: exchangeFilter === 'all'
          ? undefined
          : exchangeFilter as TextbookSearchParams['exchangeOption'],
        ordering,
        page,
        page_size: TEXTBOOKS_PER_PAGE
      };

      const response = await textbookExchangeApi.searchTextbooks(params);
      setTextbooks(response.results as unknown as TextbookListing[]);
      setTotal(response.total);
    } catch (err) {
      console.error('Error fetching textbooks:', err);
      setTextbooks([]);
      setTotal(0);
      setError('Textbooks could not be loaded. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, subjectFilter, exchangeFilter, ordering, page]);

  // A filter change invalidates the current page.
  useEffect(() => {
    setPage(1);
  }, [searchTerm, subjectFilter, exchangeFilter, ordering]);

  useEffect(() => {
    fetchTextbooks();
  }, [fetchTextbooks]);

  const setWishlisted = (id: number, wishlisted: boolean) => {
    setTextbooks(prev =>
      prev.map(item => (item.id === id ? { ...item, is_wishlisted: wishlisted } : item))
    );
  };

  const handleSave = async (textbook: TextbookListing) => {
    if (savingRef.current.has(textbook.id)) return;
    savingRef.current.add(textbook.id);
    setSavingIds(prev => [...prev, textbook.id]);

    const next = !textbook.is_wishlisted;
    setWishlisted(textbook.id, next); // optimistic
    try {
      if (next) {
        // Keep AppContext in sync with the wishlist shown elsewhere.
        await addToWishlist(transformProduct({ ...textbook, is_wishlisted: true }));
      } else {
        await removeFromWishlist(textbook.id);
      }
      toast.success(next ? 'Saved to wishlist' : 'Removed from wishlist', {
        description: textbook.title,
      });
    } catch {
      setWishlisted(textbook.id, !next); // rollback
      toast.error('Could not update saved items', { description: 'Please try again.' });
    } finally {
      savingRef.current.delete(textbook.id);
      setSavingIds(prev => prev.filter(id => id !== textbook.id));
    }
  };

  const handleShare = async (textbook: TextbookListing) => {
    const url = buildProductShareUrl(window.location.origin, textbook.slug || textbook.id);
    try {
      const result = await shareProduct({ title: textbook.title, url });
      if (result === 'copied') {
        toast.success('Link copied', {
          description: 'The textbook link is on your clipboard.',
        });
      }
    } catch {
      toast.error('Could not share this textbook', { description: 'Please try again.' });
    }
  };

  const handleContact = async (textbook: TextbookListing) => {
    if (!textbook.seller_user_id || isViewerSeller(user?.id, textbook.seller_user_id)) return;
    setContactingId(textbook.id);
    try {
      const conversation = await messagesApi.startConversation(textbook.seller_user_id, textbook.id);
      router.push(`/dashboard/messages/${conversation.id}`);
    } catch (error) {
      toast.error('Could not start the conversation', {
        description: error instanceof Error ? error.message : 'Please try again.',
      });
    } finally {
      setContactingId(null);
    }
  };

  return (
    // Reading listings is public on the backend (IsAuthenticatedOrReadOnly);
    // every signed-in role may browse, and write actions gate themselves.
    <AuthenticatedOnly>
    <div className="space-y-6">
      <div className="card-surface rounded-3xl p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Exchange
          </div>
          <h2 className="mt-4 text-lg font-semibold text-foreground font-display">Textbook exchange</h2>
          <p className="text-sm text-muted-foreground">Find, sell, or exchange textbooks with other students</p>
        </div>
        <div>
          <AddProductButton />
        </div>
      </div>

      <div className="card-surface rounded-3xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="relative col-span-2">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="text-muted-foreground" fontSize="small" />
            </div>
            <input
              id="textbook-search"
              aria-label="Search textbooks"
              type="text"
              className="min-h-11 block w-full rounded-md border border-input bg-background pl-10 pr-3 leading-5 text-foreground placeholder-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring sm:text-sm"
              placeholder="Search by title, author, ISBN, or course..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <select
            aria-label="Filter textbooks by subject"
            className="block min-h-11 w-full pl-3 pr-10 py-2 border border-input bg-background text-foreground rounded-md focus:outline-none focus:ring-ring focus:border-ring sm:text-sm"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
          >
            <option value="all">All Subjects</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Physics">Physics</option>
            <option value="Engineering">Engineering</option>
          </select>

          <select
            aria-label="Filter textbooks by exchange option"
            className="block min-h-11 w-full pl-3 pr-10 py-2 border border-input bg-background text-foreground rounded-md focus:outline-none focus:ring-ring focus:border-ring sm:text-sm"
            value={exchangeFilter}
            onChange={(e) => setExchangeFilter(e.target.value)}
          >
            <option value="all">All Options</option>
            <option value="sell">For Sale</option>
            <option value="exchange">For Exchange</option>
            <option value="both">Both</option>
          </select>

          <select
            aria-label="Sort textbooks"
            className="block min-h-11 w-full pl-3 pr-10 py-2 border border-input bg-background text-foreground rounded-md focus:outline-none focus:ring-ring focus:border-ring sm:text-sm"
            value={ordering}
            onChange={(e) => setOrdering(e.target.value)}
          >
            <option value="-created_at">Latest First</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
            <option value="title">Title A-Z</option>
          </select>
        </div>
      </div>

      {/* Textbooks Grid */}
      {loading ? (
        <LoadingState
          variant="skeleton"
          count={6}
          className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 [&>div]:h-40"
          aria-label="Loading textbooks"
        />
      ) : error ? (
        <ErrorState title="Unable to load textbooks" message={error} onRetry={fetchTextbooks} />
      ) : textbooks.length === 0 ? (
        <div className="card-surface rounded-3xl">
          <EmptyState
            icon={BookOpen}
            title="No textbooks found"
            description="Try a different search term or filter."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {textbooks.map((textbook) => {
            const condition = getConditionBadge(textbook.condition);
            const rating = Math.round(Number(textbook.average_rating) || 0);
            const viewerIsSeller = isViewerSeller(user?.id, textbook.seller_user_id);

            return (
              <div key={textbook.id} className="bg-card text-card-foreground rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow border border-border">
                <div className="relative h-48">
                  <Image
                    src={textbook.image_url || '/placeholder.jpg'}
                    alt={textbook.title || 'Textbook'}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                  <div className="absolute top-2 right-2 flex space-x-2">
                    <button
                      type="button"
                      aria-label={
                        textbook.is_wishlisted
                          ? `Remove ${textbook.title || 'textbook'} from saved`
                          : `Save ${textbook.title || 'textbook'}`
                      }
                      aria-pressed={textbook.is_wishlisted}
                      onClick={() => handleSave(textbook)}
                      disabled={savingIds.includes(textbook.id)}
                      aria-busy={savingIds.includes(textbook.id)}
                      className="min-h-11 min-w-11 rounded-full border border-border bg-card p-2 shadow-md hover:bg-accent transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {textbook.is_wishlisted ? (
                        <Bookmark className="text-primary" fontSize="small" aria-hidden="true" />
                      ) : (
                        <BookmarkBorder className="text-muted-foreground" fontSize="small" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={`Share ${textbook.title || 'textbook'}`}
                      onClick={() => handleShare(textbook)}
                      className="min-h-11 min-w-11 rounded-full border border-border bg-card p-2 shadow-md hover:bg-accent transition-colors"
                    >
                      <Share className="text-muted-foreground" fontSize="small" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-lg font-medium text-foreground mb-1">{textbook.title}</h3>
                      <p className="text-sm text-muted-foreground">{textbook.student_name || 'Student seller'}</p>
                    </div>
                    <span className="text-lg font-bold text-primary">
                      {`Ksh ${Number(textbook.price).toLocaleString()}`}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${condition.className}`}>
                      {condition.label}
                    </span>
                    {textbook.category_name && (
                      <span className="px-2 py-1 bg-primary/10 text-primary border border-primary/20 rounded-full text-xs font-medium">
                        {textbook.category_name}
                      </span>
                    )}
                    <span className="px-2 py-1 bg-muted text-muted-foreground border border-border rounded-full text-xs font-medium">
                      {textbook.available_stock > 0
                        ? `${textbook.available_stock} in stock`
                        : 'Out of stock'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center mr-2 text-sm font-semibold">
                        {(textbook.student_name || 'S').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{textbook.student_name || 'Student seller'}</p>
                        <div className="flex items-center" aria-label={`${rating} out of 5 stars`}>
                          {[...Array(5)].map((_, i) => (
                            <span
                              key={i}
                              className={`text-xs ${i < rating ? 'text-warning' : 'text-muted-foreground'}`}
                            >
                              ★
                            </span>
                          ))}
                          <span className="ml-1 text-xs text-muted-foreground">
                            {Number(textbook.average_rating || 0).toFixed(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <button
                      type="button"
                      onClick={() => handleContact(textbook)}
                      disabled={
                        !textbook.seller_user_id ||
                        viewerIsSeller ||
                        contactingId === textbook.id
                      }
                      title={
                        viewerIsSeller
                          ? 'This is your own listing'
                          : !textbook.seller_user_id
                            ? 'Seller contact is unavailable for this listing'
                            : undefined
                      }
                      className="min-h-11 flex items-center rounded-md bg-primary px-3 py-2 text-primary-foreground hover:bg-primary/90 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Message className="mr-1" fontSize="small" aria-hidden="true" />
                      {viewerIsSeller
                        ? 'Your listing'
                        : contactingId === textbook.id
                          ? 'Opening…'
                          : 'Contact'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && !error && Math.ceil(total / TEXTBOOKS_PER_PAGE) > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((prev) => prev - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {Math.ceil(total / TEXTBOOKS_PER_PAGE)}
          </span>
          <Button
            variant="outline"
            disabled={page >= Math.ceil(total / TEXTBOOKS_PER_PAGE)}
            onClick={() => setPage((prev) => prev + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
    </AuthenticatedOnly>
  );
}
