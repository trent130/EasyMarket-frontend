"use client";

import { useState, useEffect } from 'react';

import {
  Search,
  Add,
  Edit,
  Delete,
  Visibility,
  CloudUpload,
  Sort,
  MoreVert,
  CheckCircle,

} from '@mui/icons-material';
import { Product, Category } from '@/types/product';
import { myProductsApi } from '@/services/api/my-products';
import { productsApiService } from '@/services/api/products';
import { LoadingState } from '@/components/LoadingState';
import Image from 'next/image';

export default function MyProducts() {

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

        const response = await myProductsApi.getMyProducts(params);

        // Ensure response.results is an array before setting
        if (Array.isArray(response.results)) {
          setProducts(response.results);
          setPagination(prev => ({
            ...prev,
            total: response.total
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
      await myProductsApi.deleteProduct(productId);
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
          icon: <CheckCircle className="text-green-500" fontSize="small" />,
          text: 'Active',
          bgColor: 'bg-green-100',
          textColor: 'text-green-800'
        };
      case 'sold':
        return {
          icon: <CheckCircle className="text-blue-500" fontSize="small" />,
          text: 'Sold',
          bgColor: 'bg-blue-100',
          textColor: 'text-blue-800'
        };
      case 'draft':
        return {
          icon: <Edit className="text-gray-500" fontSize="small" />,
          text: 'Draft',
          bgColor: 'bg-gray-100',
          textColor: 'text-gray-800'
        };
      default:
        return {
          icon: null,
          text: status,
          bgColor: 'bg-gray-100',
          textColor: 'text-gray-800'
        };
    }
  };

  return (

    <div className="container mx-auto px-4">
      {/* Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">My Products</h1>
          <p className="text-gray-600">Manage your product listings</p>
        </div>
        <div className="mt-4 md:mt-0 flex flex-col sm:flex-row gap-2">
          <button
            onClick={() => console.log('Add product modal not implemented')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center justify-center"
          >
            <Add className="mr-2" fontSize="small" />
            Add Product
          </button>
          <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 flex items-center justify-center">
            <CloudUpload className="mr-2" fontSize="small" />
            Import
          </button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="text-gray-400" fontSize="small" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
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
            className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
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
              className="w-full flex items-center justify-between px-4 py-2 border border-gray-300 rounded-md bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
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
          <div className="text-gray-400 mb-4">
            <Add className="mx-auto h-12 w-12" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
          <p className="text-gray-500 mb-4">
            {statusFilter !== 'all'
              ? `No ${statusFilter} products found. Try changing your filters.`
              : 'Get started by adding your first product.'
            }
          </p>
          <button
            onClick={() => console.log('Add product modal not implemented')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Add Your First Product
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="relative h-48">
                <Image
                  src={product.imageUrl || '/placeholder-image.jpg'}
                  alt={product.title || 'Product'}
                  fill
                  className="object-cover"
                />
                <div className="absolute top-2 right-2">
                  <button className="p-1 bg-white rounded-full shadow-md hover:bg-gray-100">
                    <MoreVert className="text-gray-600" />
                  </button>
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-medium text-gray-900">{product.title}</h3>
                  <span className="text-lg font-bold text-blue-600">${product.price}</span>
                </div>

                <p className="text-sm text-gray-500 mb-4">{product.description}</p>

                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-gray-600">Stock: {product.availableStock || 0}</span>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusInfo(product.condition || 'active').bgColor
                    } ${getStatusInfo(product.condition || 'active').textColor}`}>
                    {getStatusInfo(product.condition || 'active').icon}
                    <span className="ml-1">{getStatusInfo(product.condition || 'active').text}</span>
                  </span>
                </div>

                <div className="flex justify-end space-x-2">
                  <button
                    className="p-2 text-gray-600 hover:text-blue-600"
                    onClick={() => window.open(`/product/${product.slug}`, '_blank')}
                    title="View Product"
                  >
                    <Visibility fontSize="small" />
                  </button>
                  <button
                    className="p-2 text-gray-600 hover:text-green-600"
                    onClick={() => window.location.href = `/dashboard/my-product/edit/${product.id}`}
                    title="Edit Product"
                  >
                    <Edit fontSize="small" />
                  </button>
                  <button
                    className="p-2 text-gray-600 hover:text-red-600"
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
