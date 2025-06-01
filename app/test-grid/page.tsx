'use client';

import React from 'react';
import { Grid, Container, Typography, Box } from '@mui/material';
import UnifiedProductCard from '@/components/Product/UnifiedProductCard';
import { Product } from '@/types/product';

// Mock product data for testing
const mockProducts: Product[] = [
  {
    id: 1,
    title: 'University Hoodie - Large',
    description: 'Comfortable university hoodie in excellent condition',
    price: 35.99,
    imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop',
    condition: 'like-new',
    availableStock: 5,
    categoryName: 'Clothing',
    student: { username: 'john_doe' },
    slug: 'university-hoodie-large',
    averageRating: 4.5,
  },
  {
    id: 2,
    title: 'Calculus: Early Transcendentals Textbook - 8th Edition',
    description: 'Essential calculus textbook for mathematics courses. Some highlighting but all pages intact.',
    price: 89.99,
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=400&fit=crop',
    condition: 'good',
    availableStock: 2,
    categoryName: 'Textbooks',
    student: { username: 'math_student' },
    slug: 'calculus-textbook-8th-edition',
    averageRating: 4.2,
  },
  {
    id: 3,
    title: 'Scientific Calculator - TI-84 Plus',
    description: 'Graphing calculator perfect for advanced mathematics and science courses.',
    price: 45.00,
    imageUrl: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=400&fit=crop',
    condition: 'good',
    availableStock: 1,
    categoryName: 'Electronics',
    student: { username: 'engineering_student' },
    slug: 'ti-84-plus-calculator',
    averageRating: 4.8,
  },
  {
    id: 4,
    title: 'Mini Fridge - Compact',
    description: 'Perfect for dorm rooms. Energy efficient and quiet operation.',
    price: 120.00,
    imageUrl: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=400&h=400&fit=crop',
    condition: 'good',
    availableStock: 1,
    categoryName: 'Appliances',
    student: { username: 'dorm_resident' },
    slug: 'mini-fridge-compact',
    averageRating: 4.0,
  },
  {
    id: 5,
    title: 'Principles of Economics (9th Edition)',
    description: 'Comprehensive economics textbook by Mankiw. Great condition with minimal wear.',
    price: 75.50,
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
    condition: 'like-new',
    availableStock: 3,
    categoryName: 'Textbooks',
    student: { username: 'econ_major' },
    slug: 'principles-economics-9th',
    averageRating: 4.3,
  },
  {
    id: 6,
    title: 'MacBook Pro 13" 2020 (M1 Chip)',
    description: 'Excellent condition laptop perfect for students. Includes charger and original box.',
    price: 899.99,
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop',
    condition: 'like-new',
    availableStock: 1,
    categoryName: 'Electronics',
    student: { username: 'cs_student' },
    slug: 'macbook-pro-13-m1-2020',
    averageRating: 4.9,
  },
  {
    id: 7,
    title: 'Desk Lamp with USB Charging',
    description: 'Modern LED desk lamp with adjustable brightness and USB charging port.',
    price: 25.99,
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=400&fit=crop',
    condition: 'new',
    availableStock: 8,
    categoryName: 'Furniture',
    student: { username: 'design_student' },
    slug: 'desk-lamp-usb-charging',
    averageRating: 4.1,
  },
  {
    id: 8,
    title: 'Art Supply Set - Professional',
    description: 'Complete set of professional art supplies including pencils, paints, and brushes.',
    price: 65.00,
    imageUrl: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400&h=400&fit=crop',
    condition: 'good',
    availableStock: 0, // Out of stock for testing
    categoryName: 'Art Supplies',
    student: { username: 'art_student' },
    slug: 'art-supply-set-professional',
    averageRating: 4.6,
  },
];

export default function TestGridPage() {
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom align="center">
        Cross-Browser Grid Test
      </Typography>
      
      <Typography variant="body1" paragraph align="center" color="text.secondary">
        This page tests the product grid layout consistency across different browsers.
        All cards should have equal heights and proper alignment.
      </Typography>

      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          Product Grid (Material-UI)
        </Typography>
        
        <Grid container spacing={3} sx={{ alignItems: 'stretch' }}>
          {mockProducts.map((product) => (
            <Grid 
              item 
              key={product.id} 
              xs={12} 
              sm={6} 
              md={4} 
              lg={3}
              sx={{ 
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <UnifiedProductCard product={product} />
            </Grid>
          ))}
        </Grid>
      </Box>

      <Box sx={{ mt: 6 }}>
        <Typography variant="h5" gutterBottom>
          Browser Compatibility Notes
        </Typography>
        <Box component="ul" sx={{ pl: 3 }}>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            <strong>Chrome/Chromium:</strong> Full support for CSS Grid, Flexbox, and aspect-ratio
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            <strong>Firefox:</strong> Includes specific fixes for flexbox behavior and line-clamp
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            <strong>Safari:</strong> Enhanced image rendering and aspect-ratio fallbacks
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            <strong>Edge:</strong> Modern Chromium-based version with full feature support
          </Typography>
        </Box>
      </Box>

      <Box sx={{ mt: 4, p: 3, bgcolor: 'background.paper', borderRadius: 2, border: 1, borderColor: 'divider' }}>
        <Typography variant="h6" gutterBottom>
          Key Improvements Made:
        </Typography>
        <Box component="ul" sx={{ pl: 3, m: 0 }}>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            ✅ Unified Material-UI Card component for consistent styling
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            ✅ Proper aspect-ratio handling with fallbacks for older browsers
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            ✅ Flexbox-based equal height cards using stretch alignment
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            ✅ Cross-browser text truncation with line-clamp
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            ✅ Next.js Image optimization with proper sizing
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            ✅ Browser-specific CSS fixes for Firefox and Safari
          </Typography>
        </Box>
      </Box>
    </Container>
  );
}
