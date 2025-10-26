'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  Box,
  Container,
  Typography,
  Rating,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Card,
  CardContent,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  formatPrice,
  formatDate,
  formatNumber,
  getConditionInfo,
  getStockStatus
} from '../../../lib/utils';
import type { Product } from '@/types/product';
import { isValidSlug } from '@/utils/validation';
// Removed unused imports: handleApiError, logError
import { productsApiService } from '@/services/api/products';
import { ResponsiveProductImage } from '@/components/Product/ResponsiveProductImage';

const ProductStatCard: React.FC<{
  title: string;
  value: string | number;
}> = ({ title, value }) => (
  <Box sx={{ flex: '0 0 auto', width: { xs: '50%', sm: '33.333%', md: '16.666%' } }}>
    <Card>
      <CardContent>
        <Typography variant="subtitle2" color="text.secondary">
          {title}
        </Typography>
        <Typography variant="h6">
          {value}
        </Typography>
      </CardContent>
    </Card>
          </Box>
);

/**
 * A single review card component.
 * 
 * @prop {string} reviewer_name The name of the reviewer.
 * @prop {string} created_at The date the review was left.
 * @prop {number} rating The rating given by the reviewer (on a scale of 1-5).
 * @prop {string} comment The comment left by the reviewer.
 * @returns A single review card component.
 */
const ReviewCard: React.FC<{
  reviewer_name: string;
  created_at: string;
  rating: number;
  comment: string;
}> = ({ reviewer_name, created_at, rating, comment }) => (
  <Card>
    <CardContent>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="subtitle2">
          {reviewer_name}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {formatDate(created_at)}
        </Typography>
      </Box>
      <Rating value={rating} size="small" readOnly />
      <Typography variant="body2" sx={{ mt: 1 }}>
        {comment}
      </Typography>
    </CardContent>
  </Card>
);

interface ProductDetailParams {
  [key: string]: string;
  slug: string;
}

/**
 * Renders the product detail page for a specific product.
 *
 * This component fetches and displays detailed information about a product
 * based on the slug obtained from the URL parameters. It includes product
 * image, title, price, description, condition, stock status, seller
 * information, available variants, and statistics such as total sales,
 * revenue, views, and rating. It also shows recent reviews for the product.
 * If the product details are loading or if there is an error in fetching the
 * product, appropriate messages are displayed.
 *
 * @return {React.ReactElement} The JSX element for the product detail page.
 */
export default function ProductDetail() {
  const params = useParams<ProductDetailParams>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    /**
     * Fetches detailed information about a product using the product slug 
     * from URL parameters. Updates the product state with the fetched data. 
     * If the operation fails, sets an error message. 
     * Updates the loading state accordingly.
     */
    const loadProduct = async () => {
      // Reset state
      setLoading(true);
      setError(null);

      try {
        // Validate slug
        const slug = params.slug;

        // Ensure slug is a string and not undefined
        if (!slug || typeof slug !== 'string') {
          throw new Error('Invalid slug');
        }

        // Validate slug format
        if (!isValidSlug(slug)) {
          throw new Error('Invalid slug format');
        }

        // Fetch product details
        console.log('productsApi:', productsApiService);
        const data = await productsApiService.getProductBySlug(slug);

        // Validate fetched data
        if (!data) {
          throw new Error('No product data found');
        }

        setProduct(data);
      } catch (error) {
        // Log the full error for debugging
        console.error('Failed to fetch product details:', error);

        // Set user-friendly error message
        if (error instanceof Error) {
          setError(error.message);
        } else {
          setError('Failed to load product details');
        }
      } finally {
        setLoading(false);
      }
    };

    // Only attempt to load if slug is present
    if (params.slug) {
      loadProduct();
    }
  }, [params.slug]); // Dependency array with explicitly typed slug


  // Loading state
  if (loading) {
    return (
      <Container
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
        }}
      >
        <CircularProgress />
      </Container>
    );
  }

  // Error state
  if (error || !product) {
    return (
      <Container sx={{ py: 4 }}>
        <Alert severity="error">
          {error || 'Unable to load product details'}
        </Alert>
      </Container>
    );
  }

  // Render product details (keep your existing render logic)
  const { color: conditionColor, label: conditionLabel } = getConditionInfo(product.condition);
  const stockStatus = getStockStatus(product.availableStock);

  return (
    <Container sx={{ py: { xs: 2, md: 4 } }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 2, md: 4 } }}>
        {/* Product Image */}
        <Box sx={{ flex: '0 0 auto', width: { xs: '100%', md: '50%' } }}>
          <ResponsiveProductImage
            src={product.imageUrl || '/placeholder.jpg'}
            alt={product.title || 'Product image'}
            priority={true}
          />
        </Box>

        {/* Product Info */}
        <Box sx={{ flex: '0 0 auto', width: { xs: '100%', md: '50%' } }}>
          <Typography
            variant="h4"
            gutterBottom
            sx={{
              fontSize: { xs: '1.75rem', sm: '2rem', md: '2.125rem' },
              lineHeight: { xs: 1.2, md: 1.167 }
            }}
          >
            {product.title}
          </Typography>

          {product.reviews && (
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Rating value={product.reviews.average || 0} precision={0.5} readOnly />
              <Typography variant="body2" sx={{ ml: 1 }}>
                ({product.reviews.count || 0} reviews)
              </Typography>
            </Box>
          )}

          <Typography
            variant="h5"
            color="primary"
            gutterBottom
            sx={{
              fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2rem' },
              fontWeight: 600
            }}
          >
            {formatPrice(product.price)}
          </Typography>

          <Box sx={{
            display: 'flex',
            gap: 1,
            mb: 2,
            flexWrap: 'wrap'
          }}>
            <Chip
              label={conditionLabel}
              color={conditionColor as 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'}
              size="small"
            />
            <Chip
              label={stockStatus.message}
              color={stockStatus.color as 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'}
              size="small"
            />
          </Box>

          <Typography variant="body1" paragraph>
            {product.description}
          </Typography>

          {/* Seller Info */}
          {product.student && (
            <Card sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Seller Information
                </Typography>
                <Typography variant="body2">
                  Seller: {product.student.username || 'Unknown'}
                </Typography>
                <Typography variant="body2">
                  Rating: <Rating value={product.student.rating || 0} size="small" readOnly />
                </Typography>
                <Typography variant="body2">
                  Products: {product.student.products_count || 0}
                </Typography>
                <Typography variant="body2">
                  Member since: {product.student.joined_date ? formatDate(product.student.joined_date) : 'Unknown'}
                </Typography>
              </CardContent>
            </Card>
          )}
        </Box>

        {/* Product Variants */}
        {product.variants && (
          <Box sx={{ flex: '0 0 auto', width: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Available Options
            </Typography>
            <Box sx={{ overflowX: 'auto' }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Option</TableCell>
                    <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>SKU</TableCell>
                    <TableCell align="right" sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                      Price Adjustment
                    </TableCell>
                    <TableCell align="right">Final Price</TableCell>
                    <TableCell align="right">Stock</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow key={product.variants.id}>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {product.variants.name}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: { xs: 'block', sm: 'none' } }}
                        >
                          SKU: {product.variants.sku}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                      {product.variants.sku}
                    </TableCell>
                    <TableCell align="right" sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                      {formatPrice(product.variants.priceAdjustment)}
                    </TableCell>
                    <TableCell align="right">
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {formatPrice(product.variants.finalPrice)}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: { xs: 'block', md: 'none' } }}
                        >
                          +{formatPrice(product.variants.priceAdjustment)}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      {product.variants.availableStock}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>
          </Box>
        )}

        {/* Statistics */}
        {product.statistics && (
          <Box sx={{ flex: '0 0 auto', width: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Product Statistics
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              <ProductStatCard
                title="Total Sales"
                value={formatNumber(product.statistics.totalSales || 0)}
              />
              <ProductStatCard
                title="Revenue"
                value={formatPrice(product.statistics.totalRevenue || 0)}
              />
              <ProductStatCard
                title="Views"
                value={formatNumber(product.statistics.viewsCount || 0)}
              />
              <ProductStatCard
                title="Rating"
                value={(product.statistics.averageRating || 0).toFixed(1)}
              />
            </Box>
          </Box>
        )}

        {/* Reviews */}
        {product.reviews && product.reviews.recent && product.reviews.recent.length > 0 && (
          <Box sx={{ flex: '0 0 auto', width: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Recent Reviews
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              {product.reviews.recent.map((review) => (
                <Box key={review.id} sx={{ flex: '0 0 auto', width: { xs: '100%', sm: '50%', md: '33.333%' } }}>
                  <ReviewCard {...review} />
                </Box>
              ))}
            </Box>
          </Box>
        )}
          </Box>
    </Container>
  );
}
