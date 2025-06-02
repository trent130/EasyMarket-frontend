'use client';

import React, { useEffect, useState } from 'react';
import { productService } from '@/services/api/products';
import { marketplaceApi } from '@/services/api/marketplace';
import Image from 'next/image';

export default function DebugImagesPage() {
  const [trendingProducts, setTrendingProducts] = useState<any[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('=== FETCHING PRODUCT DATA FOR DEBUG ===');
        
        // Fetch trending products
        const trending = await productService.getTrendingProducts();
        console.log('Trending products raw response:', trending);
        setTrendingProducts(trending);

        // Fetch featured products
        const featured = await productService.getFeaturedProducts();
        console.log('Featured products raw response:', featured);
        setFeaturedProducts(featured);

        // Fetch all products
        const allProductsResponse = await marketplaceApi.getProducts({});
        console.log('All products raw response:', allProductsResponse);
        setAllProducts(allProductsResponse.results || []);

      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div className="p-8">Loading debug data...</div>;
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Image Debug Page</h1>
      
      <div className="space-y-12">
        {/* Trending Products */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">Trending Products ({trendingProducts.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trendingProducts.slice(0, 6).map((product, index) => (
              <div key={index} className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">{product.title || 'No Title'}</h3>
                <div className="mb-4">
                  <p><strong>Image URL:</strong> {product.imageUrl || 'No image URL'}</p>
                  <p><strong>Price:</strong> ${product.price}</p>
                  <p><strong>ID:</strong> {product.id}</p>
                </div>
                <div className="relative w-full h-48 bg-gray-100 rounded">
                  <Image
                    src={product.imageUrl || '/placeholder.jpg'}
                    alt={product.title || 'Product'}
                    fill
                    className="object-cover rounded"
                    onError={(e) => {
                      console.error('Image failed to load:', product.imageUrl);
                      console.error('Error event:', e);
                    }}
                    onLoad={() => {
                      console.log('Image loaded successfully:', product.imageUrl);
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Products */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">Featured Products ({featuredProducts.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.slice(0, 6).map((product, index) => (
              <div key={index} className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">{product.title || 'No Title'}</h3>
                <div className="mb-4">
                  <p><strong>Image URL:</strong> {product.imageUrl || 'No image URL'}</p>
                  <p><strong>Price:</strong> ${product.price}</p>
                  <p><strong>ID:</strong> {product.id}</p>
                </div>
                <div className="relative w-full h-48 bg-gray-100 rounded">
                  <Image
                    src={product.imageUrl || '/placeholder.jpg'}
                    alt={product.title || 'Product'}
                    fill
                    className="object-cover rounded"
                    onError={(e) => {
                      console.error('Image failed to load:', product.imageUrl);
                      console.error('Error event:', e);
                    }}
                    onLoad={() => {
                      console.log('Image loaded successfully:', product.imageUrl);
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* All Products */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">All Products ({allProducts.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allProducts.slice(0, 6).map((product, index) => (
              <div key={index} className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">{product.title || 'No Title'}</h3>
                <div className="mb-4">
                  <p><strong>Image URL:</strong> {product.imageUrl || 'No image URL'}</p>
                  <p><strong>Price:</strong> ${product.price}</p>
                  <p><strong>ID:</strong> {product.id}</p>
                </div>
                <div className="relative w-full h-48 bg-gray-100 rounded">
                  <Image
                    src={product.imageUrl || '/placeholder.jpg'}
                    alt={product.title || 'Product'}
                    fill
                    className="object-cover rounded"
                    onError={(e) => {
                      console.error('Image failed to load:', product.imageUrl);
                      console.error('Error event:', e);
                    }}
                    onLoad={() => {
                      console.log('Image loaded successfully:', product.imageUrl);
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Raw Data Display */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">Raw Data (First Product from Each)</h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-medium">First Trending Product:</h3>
              <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
                {JSON.stringify(trendingProducts[0], null, 2)}
              </pre>
            </div>
            <div>
              <h3 className="text-lg font-medium">First Featured Product:</h3>
              <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
                {JSON.stringify(featuredProducts[0], null, 2)}
              </pre>
            </div>
            <div>
              <h3 className="text-lg font-medium">First All Product:</h3>
              <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
                {JSON.stringify(allProducts[0], null, 2)}
              </pre>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
