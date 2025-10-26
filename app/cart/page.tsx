"use client";

import React, { useState, useEffect } from 'react';
import {
    ShoppingCart,
    Trash2,
    Plus,
    Minus,
    CreditCard,
    ArrowLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { marketplaceApiService } from '@/services/api/marketplace';
import { CartItem } from '@/types/marketplace';
import Link from 'next/link';
import Image from 'next/image';



export default function CartPage() {
    const [cart, setCart] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadCart();
    }, []);

    const loadCart = async () => {
        setLoading(true);
        try {
            const cartData = await marketplaceApiService.getCart();
            // Ensure cartData is an array before setting
            if (cartData && Array.isArray(cartData)) {
                setCart(cartData);
            } else {
                console.warn('Cart API returned non-array items:', cartData);
                setCart([]);
            }
        } catch (e: unknown) {
            // Log error for debugging but don't show to user
            console.error('Failed to load cart:', e);
            // Keep empty cart - component will render empty state
            setCart([]);
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveFromCart = async (productId: number | string) => {
        try {
            const id = typeof productId === 'string' ? parseInt(productId, 10) : productId;

            // Find the cart item to get the actual product ID
            const cartItem = cart.find(item => item.id === id || item.product.id === id);
            if (!cartItem) {
                console.error('Cart item not found for ID:', id);
                return;
            }

            // Use the marketplace API to remove the item
            await marketplaceApiService.removeFromCart(cartItem.product.id);

            // Update local state for immediate UI feedback
            setCart(prevCart => Array.isArray(prevCart) ? prevCart.filter(item =>
                item.id !== id && item.product.id !== id
            ) : []);
        } catch (e: unknown) {
            // Log error for debugging but don't show to user
            console.error('Failed to remove item from cart:', e);
        }
    };

    const handleUpdateQuantity = async (productId: number | string, newQuantity: number) => {
        if (newQuantity <= 0) {
            handleRemoveFromCart(productId);
            return;
        }

        try {
            const id = typeof productId === 'string' ? parseInt(productId, 10) : productId;

            // Find the cart item to get the actual product ID
            const cartItem = cart.find(item => item.id === id || item.product.id === id);
            if (!cartItem) {
                console.error('Cart item not found for ID:', id);
                return;
            }

            // Use the marketplace API to update quantity
            await marketplaceApiService.updateCartItem(cartItem.product.id, { quantity: newQuantity });

            // Update local state for immediate UI feedback
            setCart(prevCart =>
                Array.isArray(prevCart) ? prevCart.map(item =>
                    item.id === id || item.product.id === id ? { ...item, quantity: newQuantity } : item
                ) : []
            );
        } catch (e: unknown) {
            // Log error for debugging but don't show to user
            console.error('Failed to update cart quantity:', e);
        }
    };

    // Safely calculate totals with array validation
    const subtotal = Array.isArray(cart) ? cart.reduce((sum, item) => {
        const price = item.price || 0;
        const quantity = item.quantity || 0;
        return sum + (price * quantity);
    }, 0) : 0;
    const tax = subtotal * 0.08;
    const total = subtotal + tax;

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen bg-background pt-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
                    <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                    </div>
                </div>
            </div>
        );
    }

    // Empty cart state
    if (!Array.isArray(cart) || cart.length === 0) {
        return (
            <div className="min-h-screen bg-background pt-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
                    <div className="text-center">
                        <ShoppingCart className="mx-auto h-24 w-24 text-muted-foreground mb-4" />
                        <h1 className="text-3xl font-bold text-foreground mb-2">Your cart is empty</h1>
                        <p className="text-muted-foreground mb-8">Looks like you haven't added anything to your cart yet.</p>
                        <Link href="/product">
                            <Button className="inline-flex items-center">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Continue Shopping
                            </Button>
                        </Link>
                    </div>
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
                    <h1 className="text-3xl font-bold text-foreground">Shopping Cart</h1>
                    <p className="text-muted-foreground mt-1">{Array.isArray(cart) ? cart.length : 0} {Array.isArray(cart) && cart.length === 1 ? 'item' : 'items'} in your cart</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Cart Items */}
                    <div className="lg:col-span-2">
                        <Card>
                            <CardContent className="p-6">
                                <div className="space-y-6">
                                    {Array.isArray(cart) ? cart.map((item, index) => {
                                        // Safely access item properties with fallbacks
                                        const product = item.product || {};
                                        const itemId = item.id || index;
                                        const quantity = item.quantity || 1;
                                        const price = item.price || 0;

                                        return (
                                            <div key={itemId}>
                                                <div className="flex items-center space-x-4">
                                                    {/* Product Image */}
                                                    <div className="flex-shrink-0">
                                                        <Image
                                                            src={product.image || product.imageUrl || '/placeholder.jpg'}
                                                            alt={product.title || 'Product'}
                                                            width={80}
                                                            height={80}
                                                            className="h-20 w-20 rounded-lg object-cover"
                                                        />
                                                    </div>

                                                    {/* Product Details */}
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className="text-lg font-medium text-foreground truncate">
                                                            {product.title || 'Product'}
                                                        </h3>
                                                        <p className="text-sm text-muted-foreground mt-1">
                                                            {product.description || 'No description available'}
                                                        </p>
                                                        <div className="flex items-center mt-2">
                                                            <Badge variant="secondary" className="text-xs">
                                                                {product.condition || 'New'}
                                                            </Badge>
                                                        </div>
                                                    </div>

                                                    {/* Quantity Controls */}
                                                    <div className="flex items-center space-x-2">
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            onClick={() => handleUpdateQuantity(itemId, quantity - 1)}
                                                            className="h-8 w-8"
                                                        >
                                                            <Minus className="h-3 w-3" />
                                                        </Button>
                                                        <span className="w-8 text-center text-sm font-medium">
                                                            {quantity}
                                                        </span>
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            onClick={() => handleUpdateQuantity(itemId, quantity + 1)}
                                                            className="h-8 w-8"
                                                        >
                                                            <Plus className="h-3 w-3" />
                                                        </Button>
                                                    </div>

                                                    {/* Price */}
                                                    <div className="text-right">
                                                        <p className="text-lg font-semibold text-foreground">
                                                            ${(price * quantity).toFixed(2)}
                                                        </p>
                                                        <p className="text-sm text-muted-foreground">
                                                            ${price.toFixed(2)} each
                                                        </p>
                                                    </div>

                                                    {/* Remove Button */}
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleRemoveFromCart(itemId)}
                                                        className="text-destructive hover:text-destructive/80 hover:bg-destructive/10"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                                {index < cart.length - 1 && <Separator className="mt-6" />}
                                            </div>
                                        );
                                    }) : null}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <Card className="sticky top-20">
                            <CardContent className="p-6">
                                <h2 className="text-lg font-semibold text-foreground mb-4">Order Summary</h2>

                                <div className="space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Subtotal</span>
                                        <span className="font-medium text-foreground">${subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Tax (8%)</span>
                                        <span className="font-medium text-foreground">${tax.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Shipping</span>
                                        <span className="font-medium text-green-600">Free</span>
                                    </div>
                                    <Separator />
                                    <div className="flex justify-between text-lg font-semibold text-foreground">
                                        <span>Total</span>
                                        <span>${total.toFixed(2)}</span>
                                    </div>
                                </div>

                                <Button className="w-full mt-6" size="lg">
                                    <CreditCard className="mr-2 h-4 w-4" />
                                    Proceed to Checkout
                                </Button>

                                <div className="mt-4 text-center">
                                    <p className="text-xs text-muted-foreground">
                                        Secure checkout powered by Mpesa and paypal
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}