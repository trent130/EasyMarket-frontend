"use client";

import { useState, useEffect } from 'react';
import { SellerOnly } from '@/components/RoleGuard';
import {
  Search,
  Edit,
  Delete,
  Visibility,
  CloudUpload,
  Sort,
  MoreVert,
  CheckCircle,

} from '@mui/icons-material';
import { Product, Category } from '@/types/product';
import { productsApiService } from '@/services/api/products';
import { LoadingState } from '@/components/LoadingState';
import Image from 'next/image';
import { AddProductButton } from '@/components/Product/addProductButton';

export default function MyProducts() {
  return (
    <SellerOnly>
      <MyProductsContent />
    </SellerOnly>
  );
}

function MyProductsContent() {

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'sold' | 'draft'>('all');
  const [sortBy] = useState('name');
  const [sortOrder] = useState<'asc' | 'desc'>('asc');

  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    limit: 12
  });

  // Fetch categories on component mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categoriesData = await productsApiService.getCategories();
        if (Array.isArray(categoriesData)) {
          setCategories(categoriesData);
        } else {
          console.warn('Categories API returned non-array data:', categoriesData);
          setCategories([]);
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        setCategories([]);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {
          status: statusFilter !== 'all' ? statusFilter : undefined,
          page: pagination.page,
          limit: pagination.limit
        };

        const response = await productsApiService.getMyProducts(params);

        // Response is already an array
        if (Array.isArray(response)) {
          setProducts(response);
          setPagination(prev => ({
            ...prev,
            total: response.length
          }));
        } else {
          console.warn('My Products API returned non-array results:', response);
          setProducts([]);
        }
      } catch (error) {
        // Log error for debugging but don't show to user
        console.error('Failed to fetch my products:', error);
        // Keep empty products - component will render empty state
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [statusFilter, pagination.page, pagination.limit]);

  const handleDeleteProduct = async (productId: number) => {
    try {
      await productsApiService.deleteProduct(productId);
      // Remove from local state
      setProducts(prev => prev.filter(product => product.id !== productId));
    } catch (error) {
      console.error('Failed to delete product:', error);
    }
  };



  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'active':
        return {
          icon: <CheckCircle className="text-green-600 dark:text-green-400" fontSize="small" />,
          text: 'Active',
          bgColor: 'bg-green-500/20 dark:bg-green-500/30',
          textColor: 'text-green-700 dark:text-green-300'
        };
      case 'sold':
        return {
          icon: <CheckCircle className="text-blue-600 dark:text-blue-400" fontSize="small" />,
          text: 'Sold',
          bgColor: 'bg-blue-500/20 dark:bg-blue-500/30',
          textColor: 'text-blue-700 dark:text-blue-300'
        };
      case 'draft':
        return {
          icon: <Edit className="text-muted-foreground" fontSize="small" />,
          text: 'Draft',
          bgColor: 'bg-muted',
          textColor: 'text-muted-foreground'
        };
      default:
        return {
          icon: null,
          text: status,
          bgColor: 'bg-muted',
          textColor: 'text-muted-foreground'
        };
    }
  };

  return (
    <div className="container mx-auto px-4 space-y-6">
      <div className="card-surface rounded-3xl p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Seller
          </div>
          <h1 className="mt-4 text-2xl font-semibold text-foreground font-display">My products</h1>
          <p className="text-sm text-muted-foreground">Manage your product listings</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <AddProductButton />
          <button type="button" aria-label="Import products" className="min-h-11 rounded-md bg-muted px-4 py-2 text-muted-foreground hover:bg-muted/80 flex items-center justify-center transition-colors">
            <CloudUpload className="mr-2" fontSize="small" aria-hidden="true" />
            Import
          </button>
        </div>
      </div>

      <div className="card-surface rounded-3xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="text-muted-foreground" fontSize="small" />
            </div>
            <input
              id="my-products-search"
              aria-label="Search my products"
              type="text"
              className="min-h-11 block w-full rounded-md border border-input bg-background pl-10 pr-3 leading-5 text-foreground placeholder-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring sm:text-sm"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            aria-label="Filter my products by category"
            className="block w-full pl-3 pr-10 py-2 text-base border border-input bg-background text-foreground focus:outline-none focus:ring-ring focus:border-ring sm:text-sm rounded-md"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter my products by status"
            className="block w-full pl-3 pr-10 py-2 text-base border border-input bg-background text-foreground focus:outline-none focus:ring-ring focus:border-ring sm:text-sm rounded-md"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'sold' | 'draft')}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="sold">Sold</option>
            <option value="draft">Draft</option>
          </select>

          <div className="relative">
            <button
              type="button"
              aria-label={`Sort products by ${sortBy}`}
              className="w-full flex items-center justify-between px-4 py-2 border border-input rounded-md bg-background text-sm font-medium text-foreground hover:bg-accent transition-colors"
            >
              <span className="flex items-center">
                <Sort className="mr-2" fontSize="small" />
                Sort by: {sortBy}
              </span>
              <span className={`transform ${sortOrder === 'desc' ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <LoadingState variant="skeleton" count={6} />
      ) : products.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-muted-foreground mb-4">
            <div className="mx-auto h-12 w-12 rounded-full bg-muted flex items-center justify-center">
              <span className="text-2xl">📦</span>
            </div>
          </div>
          <h3 className="text-lg font-medium text-foreground mb-2">No products found</h3>
          <p className="text-muted-foreground mb-4">
            {statusFilter !== 'all'
              ? `No ${statusFilter} products found. Try changing your filters.`
              : 'Get started by adding your first product.'
            }
          </p>
          <button
            onClick={() => console.log('Add product modal not implemented')}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
          >
            Add Your First Product
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-card text-card-foreground rounded-lg shadow-md overflow-hidden border border-border">
              <div className="relative h-48">
                <Image
                  src={product.imageUrl || '/placeholder.jpg'}
                  alt={product.title || 'Product'}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                />
                <div className="absolute top-2 right-2">
                  <button type="button" aria-label={`More actions for ${product.title || 'product'}`} className="min-h-11 min-w-11 rounded-full border border-border bg-card p-1 shadow-md hover:bg-accent transition-colors">
                    <MoreVert className="text-muted-foreground" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-medium text-foreground">{product.title}</h3>
                  <span className="text-lg font-bold text-primary">{`Ksh ${product.price?.toLocaleString()}`}</span>
                </div>

                <p className="text-sm text-muted-foreground mb-4">{product.description}</p>

                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-muted-foreground">Stock: {product.availableStock || 0}</span>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusInfo(product.condition || 'active').bgColor
                    } ${getStatusInfo(product.condition || 'active').textColor}`}>
                    {getStatusInfo(product.condition || 'active').icon}
                    <span className="ml-1">{getStatusInfo(product.condition || 'active').text}</span>
                  </span>
                </div>

                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    aria-label={`View ${product.title || 'product'}`}
                    className="p-2 text-muted-foreground hover:text-primary transition-colors"
                    onClick={() => window.open(`/product/${product.slug}`, '_blank')}
                    title="View Product"
                  >
                    <Visibility fontSize="small" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Edit ${product.title || 'product'}`}
                    className="p-2 text-muted-foreground hover:text-green-600 dark:hover:text-green-400 transition-colors"
                    onClick={() => window.location.href = `/dashboard/my-product/edit/${product.id}`}
                    title="Edit Product"
                  >
                    <Edit fontSize="small" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${product.title || 'product'}`}
                    className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                    onClick={() => handleDeleteProduct(product.id)}
                    title="Delete Product"
                  >
                    <Delete fontSize="small" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
