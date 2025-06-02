# EasyMarket Wishlist Testing Guide

## Overview

This guide provides comprehensive instructions for testing the EasyMarket wishlist functionality using curl commands. The wishlist feature allows users to save products they're interested in and later add them to their cart.

## Prerequisites

1. **Backend Server**: Ensure the EasyMarket backend server is running on `http://localhost:8000`
2. **curl**: Make sure curl is installed on your system
3. **Test Script**: Use the provided `test-wishlist-api.sh` script for automated testing

## Quick Start

### Run the Automated Test Script

```bash
./test-wishlist-api.sh
```

This script will:
- Check if the backend server is running
- Create a test user account
- Login and obtain authentication tokens
- Test all wishlist and cart functionality
- Provide detailed output of API calls and responses

## Manual Testing with curl

### 1. User Authentication

#### Create a Test User
```bash
curl -X POST http://localhost:8000/api/users/auth/signup/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "testuser@example.com",
    "password": "testpassword123"
  }'
```

#### Login to Get Access Token
```bash
curl -X POST http://localhost:8000/api/users/auth/signin/ \
  -H "Content-Type: application/json" \
  -d '{
    "username_or_email": "testuser",
    "password": "testpassword123"
  }'
```

Save the `access` token from the response for subsequent requests.

### 2. Wishlist Operations

#### Get Empty Wishlist
```bash
curl -X GET http://localhost:8000/api/marketplace/wishlist/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json"
```

Expected Response:
```json
{
  "id": 1,
  "items": [],
  "total_items": 0,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

#### Add Product to Wishlist
```bash
curl -X POST http://localhost:8000/api/marketplace/wishlist/add/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": 1
  }'
```

#### Check if Product is in Wishlist
```bash
curl -X GET http://localhost:8000/api/marketplace/wishlist/check/1/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json"
```

Expected Response:
```json
{
  "is_in_wishlist": true
}
```

#### Get Wishlist with Items
```bash
curl -X GET http://localhost:8000/api/marketplace/wishlist/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json"
```

Expected Response:
```json
{
  "id": 1,
  "items": [
    {
      "id": 1,
      "product": {
        "id": 1,
        "title": "Sample Product",
        "price": 29.99,
        "imageUrl": "/images/product1.jpg",
        "student": {
          "id": 1,
          "username": "seller"
        }
      },
      "added_at": "2024-01-01T00:00:00Z"
    }
  ],
  "total_items": 1,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

#### Remove Product from Wishlist
```bash
curl -X DELETE http://localhost:8000/api/marketplace/wishlist/items/1/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json"
```

#### Clear Entire Wishlist
```bash
curl -X DELETE http://localhost:8000/api/marketplace/wishlist/clear/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json"
```

### 3. Cart Operations

#### Get Empty Cart
```bash
curl -X GET http://localhost:8000/api/marketplace/cart/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json"
```

#### Add Product to Cart
```bash
curl -X POST http://localhost:8000/api/marketplace/cart/add/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": "1",
    "quantity": 1
  }'
```

#### Get Cart with Items
```bash
curl -X GET http://localhost:8000/api/marketplace/cart/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json"
```

## Frontend Integration

### Key Components

1. **Wishlist Page** (`app/wishlist/page.tsx`)
   - Displays user's wishlist items
   - Allows adding items to cart
   - Provides remove functionality

2. **Marketplace API** (`app/services/api/marketplace.ts`)
   - `getWishlist()` - Fetch user's wishlist
   - `addToWishlist(productId)` - Add product to wishlist
   - `removeFromWishlist(itemId)` - Remove item from wishlist
   - `isInWishlist(productId)` - Check if product is wishlisted
   - `toggleWishlist(productId)` - Toggle wishlist status

3. **Legacy Wishlist API** (`app/services/api/wishlist.ts`)
   - Older implementation, consider migrating to marketplace API

### Usage Examples

```typescript
import { marketplaceApi } from '@/services/api/marketplace';

// Get wishlist
const wishlist = await marketplaceApi.getWishlist();

// Add to wishlist
await marketplaceApi.addToWishlist(productId);

// Remove from wishlist
await marketplaceApi.removeFromWishlist(itemId);

// Check wishlist status
const isWishlisted = await marketplaceApi.isInWishlist(productId);

// Toggle wishlist
const result = await marketplaceApi.toggleWishlist(productId);
```

## API Endpoints Summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/marketplace/wishlist/` | Get user's wishlist |
| POST | `/marketplace/wishlist/add/` | Add product to wishlist |
| DELETE | `/marketplace/wishlist/items/{id}/` | Remove item from wishlist |
| GET | `/marketplace/wishlist/check/{id}/` | Check if product is in wishlist |
| DELETE | `/marketplace/wishlist/clear/` | Clear entire wishlist |
| GET | `/marketplace/cart/` | Get user's cart |
| POST | `/marketplace/cart/add/` | Add product to cart |

## Error Handling

The frontend implements robust error handling:
- Network errors are logged but don't show error messages to users
- Empty states are displayed when data is unavailable
- Authentication errors redirect to login
- API errors are handled gracefully with fallback responses

## Testing Scenarios

1. **Empty State Testing**
   - Test wishlist when no items are present
   - Verify empty state UI components

2. **Add/Remove Operations**
   - Add products to wishlist
   - Remove individual items
   - Clear entire wishlist

3. **Integration Testing**
   - Add wishlist items to cart
   - Verify data consistency between wishlist and cart

4. **Authentication Testing**
   - Test with valid tokens
   - Test with expired tokens
   - Test without authentication

## Troubleshooting

### Common Issues

1. **Backend Not Running**
   - Ensure backend server is started on port 8000
   - Check API base URL configuration

2. **Authentication Errors**
   - Verify access token is valid and not expired
   - Check Authorization header format

3. **CORS Issues**
   - Ensure backend allows requests from frontend domain
   - Check CORS configuration

### Debug Tips

- Use browser developer tools to inspect network requests
- Check console logs for detailed error messages
- Verify API responses match expected format
- Test with curl commands to isolate frontend issues

## Next Steps

1. **Backend Setup**: Set up the EasyMarket backend server
2. **Run Tests**: Execute the test script to verify functionality
3. **Frontend Testing**: Test the wishlist UI components
4. **Integration**: Verify end-to-end functionality
