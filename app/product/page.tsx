'use client';

import React, { Suspense } from 'react';
import ProductList from '@/components/Product/ProductList';
// import { AddProductButton } from '@/components/Product/addProductButton';

function ProductListFallback() {
    return (
        <div className="md:col-span-3">
            <div className="animate-pulse space-y-4">
                <div className="h-8 bg-muted rounded w-1/4"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="bg-muted rounded-lg h-64"></div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function ProductsPage() {
    return (
        <div className="container mx-auto px-4 py-8">


            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {/* <AddProductButton /> */}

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