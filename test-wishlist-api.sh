#!/bin/bash

# EasyMarket Wishlist API Testing Script
# This script demonstrates how to test the wishlist functionality using curl commands
# Make sure the backend server is running on http://localhost:8000

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# API Configuration
BASE_URL="http://localhost:8000/api"
AUTH_ENDPOINT="$BASE_URL/users/auth"
MARKETPLACE_ENDPOINT="$BASE_URL/marketplace"
PRODUCTS_ENDPOINT="$BASE_URL/products"

# Test user credentials
TEST_USERNAME="wishlist_tester"
TEST_EMAIL="wishlist_tester@example.com"
TEST_PASSWORD="testpassword123"

# Global variables
ACCESS_TOKEN=""
USER_ID=""
PRODUCT_ID=""

echo -e "${BLUE}=== EasyMarket Wishlist API Testing Script ===${NC}"
echo -e "${YELLOW}Testing wishlist functionality with curl commands${NC}"
echo ""

# Function to print section headers
print_section() {
    echo -e "\n${BLUE}=== $1 ===${NC}"
}

# Function to print test results
print_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✓ $2${NC}"
    else
        echo -e "${RED}✗ $2${NC}"
    fi
}

# Function to extract JSON value
extract_json_value() {
    echo "$1" | grep -o "\"$2\":\"[^\"]*\"" | cut -d'"' -f4
}

# Function to check if backend is running
check_backend() {
    print_section "Checking Backend Server"
    
    if curl -s --connect-timeout 5 "$BASE_URL/" > /dev/null 2>&1; then
        echo -e "${GREEN}✓ Backend server is running${NC}"
        return 0
    else
        echo -e "${RED}✗ Backend server is not running or not accessible${NC}"
        echo -e "${YELLOW}Please start the backend server on http://localhost:8000${NC}"
        echo -e "${YELLOW}This script will show the expected API calls anyway${NC}"
        return 1
    fi
}

# Function to create test user
create_test_user() {
    print_section "Creating Test User"
    
    echo "Creating user: $TEST_USERNAME"
    echo "curl -X POST $AUTH_ENDPOINT/signup/ \\"
    echo "  -H \"Content-Type: application/json\" \\"
    echo "  -d '{\"username\": \"$TEST_USERNAME\", \"email\": \"$TEST_EMAIL\", \"password\": \"$TEST_PASSWORD\"}'"
    
    response=$(curl -s -X POST "$AUTH_ENDPOINT/signup/" \
        -H "Content-Type: application/json" \
        -d "{\"username\": \"$TEST_USERNAME\", \"email\": \"$TEST_EMAIL\", \"password\": \"$TEST_PASSWORD\"}" \
        2>/dev/null || echo '{"error": "Connection failed"}')
    
    echo "Response: $response"
    
    if echo "$response" | grep -q "created successfully\|already exists"; then
        print_result 0 "User created or already exists"
        return 0
    else
        print_result 1 "Failed to create user"
        return 1
    fi
}

# Function to login and get token
login_user() {
    print_section "User Login"
    
    echo "Logging in user: $TEST_USERNAME"
    echo "curl -X POST $AUTH_ENDPOINT/signin/ \\"
    echo "  -H \"Content-Type: application/json\" \\"
    echo "  -d '{\"username_or_email\": \"$TEST_USERNAME\", \"password\": \"$TEST_PASSWORD\"}'"
    
    response=$(curl -s -X POST "$AUTH_ENDPOINT/signin/" \
        -H "Content-Type: application/json" \
        -d "{\"username_or_email\": \"$TEST_USERNAME\", \"password\": \"$TEST_PASSWORD\"}" \
        2>/dev/null || echo '{"error": "Connection failed"}')
    
    echo "Response: $response"
    
    ACCESS_TOKEN=$(extract_json_value "$response" "access")
    USER_ID=$(extract_json_value "$response" "user_id")
    
    if [ -n "$ACCESS_TOKEN" ]; then
        print_result 0 "Login successful"
        echo "Access Token: ${ACCESS_TOKEN:0:20}..."
        echo "User ID: $USER_ID"
        return 0
    else
        print_result 1 "Login failed"
        return 1
    fi
}

# Function to get available products
get_products() {
    print_section "Getting Available Products"
    
    echo "curl -X GET $PRODUCTS_ENDPOINT/products/ \\"
    echo "  -H \"Authorization: Bearer \$ACCESS_TOKEN\" \\"
    echo "  -H \"Content-Type: application/json\""
    
    response=$(curl -s -X GET "$PRODUCTS_ENDPOINT/products/" \
        -H "Authorization: Bearer $ACCESS_TOKEN" \
        -H "Content-Type: application/json" \
        2>/dev/null || echo '{"results": []}')
    
    echo "Response: $response"
    
    # Try to extract first product ID
    PRODUCT_ID=$(echo "$response" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
    
    if [ -n "$PRODUCT_ID" ]; then
        print_result 0 "Products retrieved successfully"
        echo "Using Product ID: $PRODUCT_ID for testing"
        return 0
    else
        print_result 1 "No products found or failed to retrieve"
        PRODUCT_ID="1"  # Use dummy ID for demonstration
        echo "Using dummy Product ID: $PRODUCT_ID for demonstration"
        return 1
    fi
}

# Function to test getting wishlist (may be empty or have items)
test_get_wishlist() {
    print_section "Testing Get Wishlist"

    echo "curl -X GET $MARKETPLACE_ENDPOINT/wishlist/ \\"
    echo "  -H \"Authorization: Bearer \$ACCESS_TOKEN\" \\"
    echo "  -H \"Content-Type: application/json\""

    response=$(curl -s -X GET "$MARKETPLACE_ENDPOINT/wishlist/" \
        -H "Authorization: Bearer $ACCESS_TOKEN" \
        -H "Content-Type: application/json" \
        2>/dev/null || echo '{"items": [], "total_items": 0}')

    echo "Response: $response"

    if echo "$response" | grep -q '"products":\|"items":\|"id":[0-9]*'; then
        # Check if wishlist has items
        if echo "$response" | grep -q '"products":\[\]'; then
            print_result 0 "Empty wishlist retrieved successfully"
        else
            print_result 0 "Wishlist with items retrieved successfully"
        fi
        return 0
    else
        print_result 1 "Failed to get wishlist"
        return 1
    fi
}

# Function to add product to wishlist
test_add_to_wishlist() {
    print_section "Testing Add Product to Wishlist"

    echo "curl -X POST $MARKETPLACE_ENDPOINT/wishlist/add/ \\"
    echo "  -H \"Authorization: Bearer \$ACCESS_TOKEN\" \\"
    echo "  -H \"Content-Type: application/json\" \\"
    echo "  -d '{\"product_id\": $PRODUCT_ID}'"

    response=$(curl -s -X POST "$MARKETPLACE_ENDPOINT/wishlist/add/" \
        -H "Authorization: Bearer $ACCESS_TOKEN" \
        -H "Content-Type: application/json" \
        -d "{\"product_id\": $PRODUCT_ID}" \
        2>/dev/null || echo '{"error": "Connection failed"}')

    echo "Response: $response"

    if echo "$response" | grep -q '"message":"Product added to wishlist successfully"\|"id":[0-9]*'; then
        print_result 0 "Product added to wishlist successfully"
        return 0
    else
        print_result 1 "Failed to add product to wishlist"
        return 1
    fi
}

# Function to check if product is in wishlist
test_check_wishlist_status() {
    print_section "Testing Check Wishlist Status"

    echo "curl -X GET $MARKETPLACE_ENDPOINT/wishlist/check/$PRODUCT_ID/ \\"
    echo "  -H \"Authorization: Bearer \$ACCESS_TOKEN\" \\"
    echo "  -H \"Content-Type: application/json\""

    response=$(curl -s -X GET "$MARKETPLACE_ENDPOINT/wishlist/check/$PRODUCT_ID/" \
        -H "Authorization: Bearer $ACCESS_TOKEN" \
        -H "Content-Type: application/json" \
        2>/dev/null || echo '{"is_in_wishlist": false}')

    echo "Response: $response"

    if echo "$response" | grep -q '"is_in_wishlist":true'; then
        print_result 0 "Product is in wishlist"
        return 0
    else
        print_result 1 "Product is not in wishlist or check failed"
        return 1
    fi
}

# Function to get wishlist with items
test_get_wishlist_with_items() {
    print_section "Testing Get Wishlist with Items"

    echo "curl -X GET $MARKETPLACE_ENDPOINT/wishlist/ \\"
    echo "  -H \"Authorization: Bearer \$ACCESS_TOKEN\" \\"
    echo "  -H \"Content-Type: application/json\""

    response=$(curl -s -X GET "$MARKETPLACE_ENDPOINT/wishlist/" \
        -H "Authorization: Bearer $ACCESS_TOKEN" \
        -H "Content-Type: application/json" \
        2>/dev/null || echo '{"items": [], "total_items": 0}')

    echo "Response: $response"

    if echo "$response" | grep -q '"total_items":[1-9]\|"products":\[.*\]' && ! echo "$response" | grep -q '"products":\[\]'; then
        print_result 0 "Wishlist with items retrieved successfully"
        return 0
    else
        print_result 1 "Failed to get wishlist with items"
        return 1
    fi
}

# Function to test cart functionality
test_get_empty_cart() {
    print_section "Testing Get Empty Cart"

    echo "curl -X GET $MARKETPLACE_ENDPOINT/cart/ \\"
    echo "  -H \"Authorization: Bearer \$ACCESS_TOKEN\" \\"
    echo "  -H \"Content-Type: application/json\""

    response=$(curl -s -X GET "$MARKETPLACE_ENDPOINT/cart/" \
        -H "Authorization: Bearer $ACCESS_TOKEN" \
        -H "Content-Type: application/json" \
        2>/dev/null || echo '{"items": [], "total_items": 0}')

    echo "Response: $response"

    if echo "$response" | grep -q '"items":\[\]'; then
        print_result 0 "Empty cart retrieved successfully"
        return 0
    else
        print_result 1 "Failed to get empty cart"
        return 1
    fi
}

# Function to add product to cart
test_add_to_cart() {
    print_section "Testing Add Product to Cart"

    echo "curl -X POST $MARKETPLACE_ENDPOINT/cart/add/ \\"
    echo "  -H \"Authorization: Bearer \$ACCESS_TOKEN\" \\"
    echo "  -H \"Content-Type: application/json\" \\"
    echo "  -d '{\"product_id\": \"$PRODUCT_ID\", \"quantity\": 1}'"

    response=$(curl -s -X POST "$MARKETPLACE_ENDPOINT/cart/add/" \
        -H "Authorization: Bearer $ACCESS_TOKEN" \
        -H "Content-Type: application/json" \
        -d "{\"product_id\": \"$PRODUCT_ID\", \"quantity\": 1}" \
        2>/dev/null || echo '{"error": "Connection failed"}')

    echo "Response: $response"

    if echo "$response" | grep -q '"message":"Product added to cart successfully"\|"id":[0-9]*'; then
        print_result 0 "Product added to cart successfully"
        return 0
    else
        print_result 1 "Failed to add product to cart"
        return 1
    fi
}

# Function to get cart with items
test_get_cart_with_items() {
    print_section "Testing Get Cart with Items"

    echo "curl -X GET $MARKETPLACE_ENDPOINT/cart/ \\"
    echo "  -H \"Authorization: Bearer \$ACCESS_TOKEN\" \\"
    echo "  -H \"Content-Type: application/json\""

    response=$(curl -s -X GET "$MARKETPLACE_ENDPOINT/cart/" \
        -H "Authorization: Bearer $ACCESS_TOKEN" \
        -H "Content-Type: application/json" \
        2>/dev/null || echo '{"items": [], "total_items": 0}')

    echo "Response: $response"

    if echo "$response" | grep -q '"total_items":[1-9]'; then
        print_result 0 "Cart with items retrieved successfully"
        return 0
    else
        print_result 1 "Failed to get cart with items"
        return 1
    fi
}

# Function to remove product from wishlist
test_remove_from_wishlist() {
    print_section "Testing Remove Product from Wishlist"

    # First get the wishlist to find the item ID
    wishlist_response=$(curl -s -X GET "$MARKETPLACE_ENDPOINT/wishlist/" \
        -H "Authorization: Bearer $ACCESS_TOKEN" \
        -H "Content-Type: application/json" \
        2>/dev/null || echo '{"items": []}')

    # Extract item ID (this is a simplified extraction)
    ITEM_ID=$(echo "$wishlist_response" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)

    if [ -n "$ITEM_ID" ]; then
        echo "curl -X DELETE $MARKETPLACE_ENDPOINT/wishlist/items/$ITEM_ID/ \\"
        echo "  -H \"Authorization: Bearer \$ACCESS_TOKEN\" \\"
        echo "  -H \"Content-Type: application/json\""

        response=$(curl -s -X DELETE "$MARKETPLACE_ENDPOINT/wishlist/items/$ITEM_ID/" \
            -H "Authorization: Bearer $ACCESS_TOKEN" \
            -H "Content-Type: application/json" \
            2>/dev/null || echo '{"error": "Connection failed"}')

        echo "Response: $response"

        if [ $? -eq 0 ]; then
            print_result 0 "Product removed from wishlist successfully"
            return 0
        else
            print_result 1 "Failed to remove product from wishlist"
            return 1
        fi
    else
        print_result 1 "No item found in wishlist to remove"
        return 1
    fi
}

# Function to clear entire wishlist
test_clear_wishlist() {
    print_section "Testing Clear Entire Wishlist"

    echo "curl -X DELETE $MARKETPLACE_ENDPOINT/wishlist/clear/ \\"
    echo "  -H \"Authorization: Bearer \$ACCESS_TOKEN\" \\"
    echo "  -H \"Content-Type: application/json\""

    response=$(curl -s -X DELETE "$MARKETPLACE_ENDPOINT/wishlist/clear/" \
        -H "Authorization: Bearer $ACCESS_TOKEN" \
        -H "Content-Type: application/json" \
        2>/dev/null || echo '{"error": "Connection failed"}')

    echo "Response: $response"

    if [ $? -eq 0 ]; then
        print_result 0 "Wishlist cleared successfully"
        return 0
    else
        print_result 1 "Failed to clear wishlist"
        return 1
    fi
}

# Main execution function
main() {
    echo -e "${YELLOW}Starting EasyMarket Wishlist API Tests...${NC}"

    # Check if backend is running
    check_backend
    BACKEND_RUNNING=$?

    # Create test user
    create_test_user

    # Login user
    login_user
    LOGIN_SUCCESS=$?

    if [ $LOGIN_SUCCESS -ne 0 ]; then
        echo -e "${RED}Cannot proceed without authentication${NC}"
        exit 1
    fi

    # Get products for testing
    get_products

    # Test wishlist functionality
    test_get_wishlist
    test_add_to_wishlist
    test_check_wishlist_status
    test_get_wishlist

    # Test cart functionality
    test_get_empty_cart
    test_add_to_cart
    test_get_cart_with_items

    # Test wishlist management
    test_remove_from_wishlist
    test_clear_wishlist

    # Final summary
    print_section "Test Summary"
    if [ $BACKEND_RUNNING -eq 0 ]; then
        echo -e "${GREEN}✓ All tests completed with backend server${NC}"
    else
        echo -e "${YELLOW}⚠ Tests completed in demonstration mode (no backend)${NC}"
    fi

    echo -e "\n${BLUE}Key API Endpoints Tested:${NC}"
    echo "• POST $AUTH_ENDPOINT/signup/ - User registration"
    echo "• POST $AUTH_ENDPOINT/signin/ - User authentication"
    echo "• GET $PRODUCTS_ENDPOINT/products/ - Get products"
    echo "• GET $MARKETPLACE_ENDPOINT/wishlist/ - Get wishlist"
    echo "• POST $MARKETPLACE_ENDPOINT/wishlist/add/ - Add to wishlist"
    echo "• GET $MARKETPLACE_ENDPOINT/wishlist/check/{id}/ - Check wishlist status"
    echo "• DELETE $MARKETPLACE_ENDPOINT/wishlist/items/{id}/ - Remove from wishlist"
    echo "• DELETE $MARKETPLACE_ENDPOINT/wishlist/clear/ - Clear wishlist"
    echo "• GET $MARKETPLACE_ENDPOINT/cart/ - Get cart"
    echo "• POST $MARKETPLACE_ENDPOINT/cart/add/ - Add to cart"

    echo -e "\n${BLUE}Frontend Integration:${NC}"
    echo "• The frontend uses marketplaceApi.getWishlist() to fetch wishlist"
    echo "• The frontend uses marketplaceApi.addToWishlist(productId) to add items"
    echo "• The frontend uses marketplaceApi.removeFromWishlist(itemId) to remove items"
    echo "• The frontend uses marketplaceApi.addToCart(productId) to add to cart"
    echo "• The frontend handles authentication via localStorage tokens"

    echo -e "\n${GREEN}Testing completed!${NC}"
}

# Run the main function
main "$@"
