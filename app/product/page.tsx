'use client';

import React, { Suspense } from 'react';
import ProductList from '@/components/Product/ProductList';
import { ProductGridSkeleton } from '@/components/ui/skeletons';

function ProductListFallback() {
    return (
        <div className="md:col-span-3">
            <div className="mb-4 h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 animate-pulse"></div>
            <ProductGridSkeleton count={9} />
        </div>
    );
}

export default function ProductsPage() {
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {/* Products */}
                <Suspense fallback={<ProductListFallback />}>
                    <div className="md:col-span-3">
                        <ProductList />
                    </div>
                </Suspense>
            </div>
        </div>
    );
}