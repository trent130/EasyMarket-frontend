'use client';

import React, { useState, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";
import { marketplaceApiService } from '@/services/api/marketplace';
import { WishlistItem } from '@/types/api';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, ShoppingCart, Trash2, ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { LoadingState } from "@/components/LoadingState";
import { ensureArray } from '@/utils/arrayUtils';

export default function WishlistPage() {
    const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        const fetchWishlist = async () => {
            try {
                setLoading(true);
                const wishlist = await marketplaceApiService.getWishlist();
                setWishlistItems(ensureArray(wishlist));
            } catch (e: unknown) {
                // Log error for debugging but don't show to user
                console.error('Failed to fetch wishlist:', e);
                // Keep empty wishlist - component will render empty state
                setWishlistItems([]);
            } finally {
                setLoading(false);
            }
        };

        fetchWishlist();
    }, []);

    const handleRemoveFromWishlist = async (itemId: number) => {
        try {
            await marketplaceApiService.removeFromWishlist(itemId);
            setWishlistItems(prevItems => prevItems.filter(item => item.id !== itemId));
            toast({
                description: 'Product removed from wishlist.'
            });
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : 'Failed to remove product from wishlist';
            toast({
                variant: "destructive",
                title: "Error",
                description: errorMessage,
            });
        }
    };

    const handleAddToCart = async (productId: number) => {
        try {
            await marketplaceApiService.addToCart({ product: productId, quantity: 1 });
            toast({
                description: 'Product added to cart.'
            });
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : 'Failed to add product to cart';
            toast({
                variant: "destructive",
                title: "Error",
                description: errorMessage,
            });
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
                    <LoadingState variant="skeleton" count={6} />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
                {/* Header */}
                <div className="mb-8">
                    <Link href="/product" className="inline-flex items-center text-primary hover:text-primary/80 mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Continue Shopping
                    </Link>
                    <h1 className="text-3xl font-bold text-foreground">My Wishlist</h1>
                    <p className="text-muted-foreground mt-1">{wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} in your wishlist</p>
                </div>

                {wishlistItems.length === 0 ? (
                    <div className="text-center py-16">
                        <Heart className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
                        <h2 className="text-2xl font-semibold text-foreground mb-2">Your wishlist is empty</h2>
                        <p className="text-muted-foreground mb-6">Save items you love to your wishlist and shop them later.</p>
                        <Link href="/product">
                            <Button>
                                <ShoppingCart className="mr-2 h-4 w-4" />
                                Browse Products
                            </Button>
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {wishlistItems.map((item: WishlistItem) => (
                            <Card key={item.id} className="group hover:shadow-lg transition-shadow">
                                <div className="relative">
                                    <Image
                                        src={item.product.image || item.product.imageUrl || '/placeholder.jpg'}
                                        alt={item.product.title || 'Product image'}
                                        width={300}
                                        height={200}
                                        className="w-full h-48 object-cover rounded-t-lg"
                                    />
                                </div>
                                <CardContent className="p-4">
                                    <h3 className="text-lg font-semibold text-foreground mb-2 line-clamp-2">
                                        {item.product.title}
                                    </h3>
                                    <div className="flex items-center gap-2 mb-2">
                                        {item.product.condition && (
                                            <Badge variant="secondary" className="text-xs">
                                                {item.product.condition}
                                            </Badge>
                                        )}
                                        {item.product.categoryName && (
                                            <Badge variant="outline" className="text-xs">
                                                {item.product.categoryName}
                                            </Badge>
                                        )}
                                    </div>
                                    <p className="text-2xl font-bold text-primary mb-2">
                                        ${item.product.price.toFixed(2)}
                                    </p>
                                    <p className="text-sm text-muted-foreground mb-4">
                                        Seller: {item.product.student?.username || 'Unknown'}
                                    </p>
                                    <div className="flex gap-2">
                                        <Button
                                            onClick={() => handleAddToCart(item.product.id)}
                                            className="flex-1"
                                        >
                                            <ShoppingCart className="mr-2 h-4 w-4" />
                                            Add to Cart
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            onClick={() => handleRemoveFromWishlist(item.id)}
                                            className="text-destructive hover:text-destructive/80 hover:bg-destructive/10"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
