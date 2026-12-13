"use client";

import { useCallback, useEffect, useState } from 'react';

import {
  Search,
  BookmarkBorder,
  Share,
  Message
} from '@mui/icons-material';
import { textbookExchangeApi } from '@/services/api/textbook-exchange';
import { TextbookSearchParams } from '@/types/common';
import Image from 'next/image';
import { AddProductButton } from '@/components/Product/addProductButton';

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
    className: 'bg-green-500/20 text-green-700 dark:text-green-300 border border-green-500/30'
  },
  like_new: {
    label: 'Like New',
    className: 'bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/30'
  },
  good: {
    label: 'Good',
    className: 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-300 border border-yellow-500/30'
  },
  fair: {
    label: 'Fair',
    className: 'bg-orange-500/20 text-orange-700 dark:text-orange-300 border border-orange-500/30'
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
        page: 1
      };

      const response = await textbookExchangeApi.searchTextbooks(params);
      setTextbooks(response.results as unknown as TextbookListing[]);
    } catch (err) {
      console.error('Error fetching textbooks:', err);
      setTextbooks([]);
      setError('Textbooks could not be loaded. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, subjectFilter, exchangeFilter, ordering]);

  useEffect(() => {
    fetchTextbooks();
  }, [fetchTextbooks]);

  return (
    <div className="container mx-auto px-4 space-y-6">
      <div className="card-surface rounded-3xl p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Exchange
          </div>
          <h2 className="mt-4 text-2xl font-semibold text-foreground font-display">Textbook exchange</h2>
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
            className="block w-full pl-3 pr-10 py-2 border border-input bg-background text-foreground rounded-md focus:outline-none focus:ring-ring focus:border-ring sm:text-sm"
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
            className="block w-full pl-3 pr-10 py-2 border border-input bg-background text-foreground rounded-md focus:outline-none focus:ring-ring focus:border-ring sm:text-sm"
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
            className="block w-full pl-3 pr-10 py-2 border border-input bg-background text-foreground rounded-md focus:outline-none focus:ring-ring focus:border-ring sm:text-sm"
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="bg-card rounded-lg shadow-md p-4 animate-pulse border border-border">
              <div className="w-full h-48 bg-muted rounded-md mb-4"></div>
              <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-muted rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="card-surface rounded-3xl p-8 text-center">
          <h3 className="text-lg font-medium text-foreground mb-2">Unable to load textbooks</h3>
          <p className="text-sm text-muted-foreground mb-4">{error}</p>
          <button
            type="button"
            onClick={fetchTextbooks}
            className="min-h-11 rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Retry
          </button>
        </div>
      ) : textbooks.length === 0 ? (
        <div className="card-surface rounded-3xl p-8 text-center">
          <h3 className="text-lg font-medium text-foreground mb-2">No textbooks found</h3>
          <p className="text-sm text-muted-foreground">
            Try a different search term or filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {textbooks.map((textbook) => {
            const condition = getConditionBadge(textbook.condition);
            const rating = Math.round(Number(textbook.average_rating) || 0);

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
                    <button type="button" aria-label={`Save ${textbook.title || 'textbook'}`} className="min-h-11 min-w-11 rounded-full border border-border bg-card p-2 shadow-md hover:bg-accent transition-colors">
                      <BookmarkBorder className="text-muted-foreground" fontSize="small" aria-hidden="true" />
                    </button>
                    <button type="button" aria-label={`Share ${textbook.title || 'textbook'}`} className="min-h-11 min-w-11 rounded-full border border-border bg-card p-2 shadow-md hover:bg-accent transition-colors">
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
                      <span className="px-2 py-1 bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 rounded-full text-xs font-medium">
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
                              className={`text-xs ${i < rating ? 'text-yellow-500 dark:text-yellow-400' : 'text-muted-foreground'}`}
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
                    <button type="button" className="min-h-11 flex items-center rounded-md bg-primary px-3 py-2 text-primary-foreground hover:bg-primary/90 transition-colors">
                      <Message className="mr-1" fontSize="small" aria-hidden="true" />
                      Contact
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
