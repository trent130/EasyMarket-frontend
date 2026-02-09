"use client";

import React, { useState, useEffect } from 'react';
import { productsApiService } from '@/services/api/products';
import { Category } from '@/types/product';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Folder, Package } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const CategoryPage = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const data = await productsApiService.getCategories();
                setCategories(data);
            } catch (error) {
                console.error('Failed to fetch categories:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, []);

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="h-48 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
                    ))}
                </div>
            </div>
        );
    }

    if (categories.length === 0) {
        return (
            <div className="container mx-auto px-4 py-8">
                <EmptyState
                    icon={Folder}
                    title="No categories found"
                    description="Categories will appear here once they are added."
                    actionLabel="Browse Products"
                    actionHref="/product"
                />
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8">Browse Categories</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {categories.map((category) => (
                    <Link key={category.id} href={`/product?category=${category.id}`}>
                        <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                            <CardContent className="p-6">
                                <div className="flex flex-col items-center text-center">
                                    {category.image ? (
                                        <Image
                                            src={category.image}
                                            alt={category.name}
                                            width={80}
                                            height={80}
                                            className="rounded-full mb-4"
                                        />
                                    ) : (
                                        <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mb-4">
                                            <Package className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                                        </div>
                                    )}
                                    <h3 className="font-semibold text-lg mb-2">{category.name}</h3>
                                    {category.description && (
                                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                                            {category.description}
                                        </p>
                                    )}
                                    {category.productCount !== undefined && (
                                        <p className="text-sm text-gray-500 mt-2">
                                            {category.productCount} products
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default CategoryPage;