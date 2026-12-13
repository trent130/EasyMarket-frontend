"use client";

import { useState, useEffect } from 'react';

import { 
  Search, 
  SwapHoriz, 
  BookmarkBorder, 
  Share, 
  Message 
} from '@mui/icons-material'; //FilterList, Sort, School, LocalOffer, Book,
import { textbookExchangeApi } from '@/services/api/textbook-exchange';
import { Product, Textbook } from '@/types/product';
import Image from 'next/image';
import { AddProductButton } from '@/components/Product/addProductButton';

// Interface for textbook API response that extends Product with textbook-specific fields
interface TextbookApiResponse extends Product {
  isbn?: string;
  exchangeOption?: 'Sell' | 'Exchange' | 'Both';
  course_code?: string;
  subject?: string;
  edition?: string;
}


export default function TextbookExchange() {

  const [textbooks, setTextbooks] = useState<Textbook[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [conditionFilter] = useState('all');
  const [exchangeFilter, setExchangeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  useEffect(() => {
    const fetchTextbooks = async () => {
      setLoading(true);
      try {
        const params = {
          title: searchTerm,
          subject: subjectFilter === 'all' ? undefined : subjectFilter,
          condition: conditionFilter === 'all' ? undefined : conditionFilter,
          exchangeOption: exchangeFilter === 'all' ? undefined : exchangeFilter,
          sortBy,
        };
/**
 * TODO: look at this fetched textbook functionality and how the product type and textbook type should intercept each other
 * to  make sure the typescript error highlight is solved.
 */
        const response = await textbookExchangeApi.searchTextbooks(params);
        const fetchedTextbooks: Textbook[] = response.results.map((product: TextbookApiResponse) => ({
          // Product properties
          id: product.id,
          slug: product.slug,
          title: product.title,
          description: product.description,
          price: product.price,
          categoryId: product.categoryId,
          categoryName: product.categoryName,
          imageUrl: product.imageUrl,
          isActive: product.isActive,
          student: product.student,
          isWishlisted: product.isWishlisted,
          availableStock: product.availableStock,
          condition: product.condition,
          createdAt: product.createdAt,
          averageRating: product.averageRating,
          updatedAt: product.updatedAt,
          variants: product.variants,
          statistics: product.statistics,
          reviews: product.reviews,
          // Textbook-specific properties
          author: product.student.username,
          isbn: product.isbn || 'N/A',
          exchangeOption: product.exchangeOption || 'Sell',
          course: product.course_code || 'N/A',
          subject: product.subject || 'N/A',
          edition: product.edition || 'N/A',
          image: Array.isArray(product.imageUrl) ? product.imageUrl[0] || '' : product.imageUrl || '',
          owner: product.student,
          postedDate: new Date(product.createdAt),
        }));

        setTextbooks(fetchedTextbooks);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching textbooks:', error);
        setLoading(false);
      }
    };

    fetchTextbooks();
  }, [searchTerm, subjectFilter, conditionFilter, exchangeFilter, sortBy]);

  const getConditionBadgeColor = (condition: string) => {
    const colors: Record<string, string> = {
      'New': 'bg-green-500/20 text-green-700 dark:text-green-300 border border-green-500/30',
      'Like New': 'bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/30',
      'Very Good': 'bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30',
      'Good': 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-300 border border-yellow-500/30',
      'Fair': 'bg-orange-500/20 text-orange-700 dark:text-orange-300 border border-orange-500/30',
    };
    return colors[condition] || 'bg-muted text-muted-foreground border border-border';
  };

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
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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
            <option value="Sell">For Sale</option>
            <option value="Exchange">For Exchange</option>
            <option value="Both">Both</option>
          </select>

          <select
            aria-label="Sort textbooks"
            className="block w-full pl-3 pr-10 py-2 border border-input bg-background text-foreground rounded-md focus:outline-none focus:ring-ring focus:border-ring sm:text-sm"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="date">Latest First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="condition">Condition</option>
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
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {textbooks.map((textbook) => (
            <div key={textbook.id} className="bg-card text-card-foreground rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow border border-border">
              <div className="relative h-48">
                <Image
                  src={textbook.image || '/placeholder.jpg'}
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
                    <p className="text-sm text-muted-foreground">{textbook.author}</p>
                  </div>
                  <span className="text-lg font-bold text-primary">{`Ksh ${textbook.price?.toLocaleString()}`}</span>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getConditionBadgeColor(textbook.condition)}`}>
                    {textbook.condition}
                  </span>
                  <span className="px-2 py-1 bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 rounded-full text-xs font-medium">
                    {textbook.course}
                  </span>
                  <span className="px-2 py-1 bg-muted text-muted-foreground border border-border rounded-full text-xs font-medium">
                    {textbook.edition}
                  </span>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <Image
                      src="/placeholder.jpg"
                      alt={textbook.owner.username || 'User'}
                      width={32}
                      height={32}
                      sizes="32px"
                      className="w-8 h-8 rounded-full mr-2"
                    />
                    <div>
                      <p className="text-sm font-medium text-foreground">{textbook.owner.username}</p>
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <span
                            key={i}
                            className={`text-xs ${i < Math.floor(textbook.owner.rating) ? 'text-yellow-500 dark:text-yellow-400' : 'text-muted-foreground'}`}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <button type="button" className="min-h-11 flex items-center rounded-md bg-primary px-3 py-2 text-primary-foreground hover:bg-primary/90 transition-colors">
                    <Message className="mr-1" fontSize="small" aria-hidden="true" />
                    Contact
                  </button>
                  {textbook.exchangeOption !== 'Sell' && (
                    <button type="button" className="min-h-11 flex items-center rounded-md bg-green-600 px-3 py-2 text-white hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 transition-colors">
                      <SwapHoriz className="mr-1" fontSize="small" aria-hidden="true" />
                      Exchange
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
