'use client';

import React, { useState, useEffect } from 'react';
import {
    Box,
    Grid2,
    Typography,
    CircularProgress,
    Button,
    Card,
    CardContent,
    CardMedia,
    IconButton
} from '@mui/material';
import { Delete, ShoppingCart } from '@mui/icons-material';
import { useToast } from "@/hooks/use-toast";
import { marketplaceApi } from '@/services/api/marketplace';
import { wishlistApi, WishlistItem } from '@/services/api/wishlist';

export default function WishlistPage() {
    const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        const fetchWishlist = async () => {
            try {
                setLoading(true);
                const wishlist = await wishlistApi.getWishlist();
                setWishlistItems(wishlist.items);
            } catch (e: unknown) {
                // Log error for debugging but don't show to user
                console.error('Failed to fetch wishlist:', e);
                // Keep empty wishlist - component will render empty state
            } finally {
                setLoading(false);
            }
        };

        fetchWishlist();
    }, []);

    const handleRemoveFromWishlist = async (itemId: number) => {
        try {
            await wishlistApi.removeFromWishlist(itemId);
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
            await marketplaceApi.addToCart(productId.toString());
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
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box p={3} sx={{ mt: 5 }}>
            <Typography variant="h4" gutterBottom>
                My Wishlist
            </Typography>

            {wishlistItems.length === 0 ? (
                <Typography>Your wishlist is empty.</Typography>
            ) : (
                <Grid2 container spacing={3}>
                    {wishlistItems.map((item: WishlistItem) => (
                        <Grid2 key={item.id} size={{ xs: 12, sm: 6, md: 4 }}>
                            <Card>
                                <CardMedia
                                    component="img"
                                    height="200"
                                    image={item.product.image || '/placeholder-image.jpg'}
                                    alt={item.product.title}
                                    sx={{ objectFit: 'cover' }}
                                />
                                <CardContent>
                                    <Typography gutterBottom variant="h6" component="div">
                                        {item.product.title}
                                    </Typography>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ mb: 2 }}
                                    >
                                        {item.product.condition && `Condition: ${item.product.condition}`}
                                        {item.product.category && ` • ${item.product.category.name}`}
                                    </Typography>
                                    <Typography variant="h6" color="primary" gutterBottom>
                                        ${item.product.price.toFixed(2)}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                        Seller: {item.product.seller.username}
                                    </Typography>
                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                        <Button
                                            variant="contained"
                                            color="primary"
                                            startIcon={<ShoppingCart />}
                                            onClick={() => handleAddToCart(item.product.id)}
                                            fullWidth
                                        >
                                            Add to Cart
                                        </Button>
                                        <IconButton
                                            color="error"
                                            onClick={() => handleRemoveFromWishlist(item.id)}
                                        >
                                            <Delete />
                                        </IconButton>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid2>
                    ))}
                </Grid2>
            )}
        </Box>
    );
}
