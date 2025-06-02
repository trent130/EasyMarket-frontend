#!/bin/bash

# EasyMarket Cart API Testing Script
# This script tests the updated cart functionality with the new backend endpoints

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

# Test user credentials
TEST_USERNAME="cart_tester"
TEST_EMAIL="cart_tester@example.com"
TEST_PASSWORD="testpassword123"

# Global variables
ACCESS_TOKEN=""
PRODUCT_ID="41"  # Using a known product ID

echo -e "${BLUE}=== EasyMarket Cart API Testing Script ===${NC}"
echo -e "${YELLOW}Testing updated cart functionality with new backend endpoints${NC}"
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
        return 1
    fi
}

# Function to create test user
create_test_user() {
    print_section "Creating Test User"
    
    echo "Creating user: $TEST_USERNAME"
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
    response=$(curl -s -X POST "$AUTH_ENDPOINT/signin/" \
        -H "Content-Type: application/json" \
        -d "{\"username_or_email\": \"$TEST_USERNAME\", \"password\": \"$TEST_PASSWORD\"}" \
        2>/dev/null || echo '{"error": "Connection failed"}')
    
    echo "Response: $response"
    
    ACCESS_TOKEN=$(extract_json_value "$response" "access")
    
    if [ -n "$ACCESS_TOKEN" ]; then
        print_result 0 "Login successful"
        echo "Access Token: ${ACCESS_TOKEN:0:20}..."
        return 0
    else
        print_result 1 "Login failed"
        return 1
    fi
}

# Function to test getting empty cart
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

    if echo "$response" | grep -q '"results":\[\]\|"items":\[\]'; then
        print_result 0 "Empty cart retrieved successfully"
        return 0
    else
        print_result 1 "Failed to get empty cart"
        return 1
    fi
}

# Function to add product to cart using new endpoint
test_add_to_cart() {
    print_section "Testing Add Product to Cart (New Endpoint)"

    echo "curl -X POST $MARKETPLACE_ENDPOINT/cart/add/ \\"
    echo "  -H \"Authorization: Bearer \$ACCESS_TOKEN\" \\"
    echo "  -H \"Content-Type: application/json\" \\"
    echo "  -d '{\"product_id\": $PRODUCT_ID, \"quantity\": 2}'"

    response=$(curl -s -X POST "$MARKETPLACE_ENDPOINT/cart/add/" \
        -H "Authorization: Bearer $ACCESS_TOKEN" \
        -H "Content-Type: application/json" \
        -d "{\"product_id\": $PRODUCT_ID, \"quantity\": 2}" \
        2>/dev/null || echo '{"error": "Connection failed"}')

    echo "Response: $response"

    if echo "$response" | grep -q '"message":"Item added to cart successfully"\|"action":"created"'; then
        print_result 0 "Product added to cart successfully"
        return 0
    else
        print_result 1 "Failed to add product to cart"
        return 1
    fi
}

# Function to add same product again (should update quantity)
test_add_duplicate_product() {
    print_section "Testing Add Duplicate Product (Should Update Quantity)"

    echo "curl -X POST $MARKETPLACE_ENDPOINT/cart/add/ \\"
    echo "  -H \"Authorization: Bearer \$ACCESS_TOKEN\" \\"
    echo "  -H \"Content-Type: application/json\" \\"
    echo "  -d '{\"product_id\": $PRODUCT_ID, \"quantity\": 1}'"

    response=$(curl -s -X POST "$MARKETPLACE_ENDPOINT/cart/add/" \
        -H "Authorization: Bearer $ACCESS_TOKEN" \
        -H "Content-Type: application/json" \
        -d "{\"product_id\": $PRODUCT_ID, \"quantity\": 1}" \
        2>/dev/null || echo '{"error": "Connection failed"}')

    echo "Response: $response"

    if echo "$response" | grep -q '"message":"Item quantity updated successfully"\|"action":"updated"'; then
        print_result 0 "Product quantity updated successfully"
        return 0
    else
        print_result 1 "Failed to update product quantity"
        return 1
    fi
}

# Function to update cart item quantity
test_update_cart_quantity() {
    print_section "Testing Update Cart Item Quantity"

    echo "curl -X POST $MARKETPLACE_ENDPOINT/cart/update-quantity/ \\"
    echo "  -H \"Authorization: Bearer \$ACCESS_TOKEN\" \\"
    echo "  -H \"Content-Type: application/json\" \\"
    echo "  -d '{\"product_id\": $PRODUCT_ID, \"quantity\": 5}'"

    response=$(curl -s -X POST "$MARKETPLACE_ENDPOINT/cart/update-quantity/" \
        -H "Authorization: Bearer $ACCESS_TOKEN" \
        -H "Content-Type: application/json" \
        -d "{\"product_id\": $PRODUCT_ID, \"quantity\": 5}" \
        2>/dev/null || echo '{"error": "Connection failed"}')

    echo "Response: $response"

    if echo "$response" | grep -q '"message":"Item quantity updated successfully"\|"action":"updated"'; then
        print_result 0 "Cart item quantity updated successfully"
        return 0
    else
        print_result 1 "Failed to update cart item quantity"
        return 1
    fi
}

# Function to get cart with items
test_get_cart_with_items() {
    print_section "Testing Get Cart with Items"

    response=$(curl -s -X GET "$MARKETPLACE_ENDPOINT/cart/" \
        -H "Authorization: Bearer $ACCESS_TOKEN" \
        -H "Content-Type: application/json" \
        2>/dev/null || echo '{"items": [], "total_items": 0}')

    echo "Response: $response"

    if echo "$response" | grep -q '"total_items":[1-9]\|"quantity":[1-9]'; then
        print_result 0 "Cart with items retrieved successfully"
        return 0
    else
        print_result 1 "Failed to get cart with items"
        return 1
    fi
}

# Function to remove item from cart (using quantity 0)
test_remove_from_cart() {
    print_section "Testing Remove Item from Cart (Quantity 0)"

    echo "curl -X POST $MARKETPLACE_ENDPOINT/cart/update-quantity/ \\"
    echo "  -H \"Authorization: Bearer \$ACCESS_TOKEN\" \\"
    echo "  -H \"Content-Type: application/json\" \\"
    echo "  -d '{\"product_id\": $PRODUCT_ID, \"quantity\": 0}'"

    response=$(curl -s -X POST "$MARKETPLACE_ENDPOINT/cart/update-quantity/" \
        -H "Authorization: Bearer $ACCESS_TOKEN" \
        -H "Content-Type: application/json" \
        -d "{\"product_id\": $PRODUCT_ID, \"quantity\": 0}" \
        2>/dev/null || echo '{"error": "Connection failed"}')

    echo "Response: $response"

    if echo "$response" | grep -q '"message":"Item removed from cart"\|"action":"removed"'; then
        print_result 0 "Item removed from cart successfully"
        return 0
    else
        print_result 1 "Failed to remove item from cart"
        return 1
    fi
}

# Main execution function
main() {
    echo -e "${YELLOW}Starting EasyMarket Cart API Tests...${NC}"

    # Check if backend is running
    check_backend
    BACKEND_RUNNING=$?

    if [ $BACKEND_RUNNING -ne 0 ]; then
        echo -e "${RED}Backend server is not running. Please start it first.${NC}"
        exit 1
    fi

    # Create test user
    create_test_user

    # Login user
    login_user
    LOGIN_SUCCESS=$?

    if [ $LOGIN_SUCCESS -ne 0 ]; then
        echo -e "${RED}Cannot proceed without authentication${NC}"
        exit 1
    fi

    # Test cart functionality
    test_get_empty_cart
    test_add_to_cart
    test_add_duplicate_product
    test_get_cart_with_items
    test_update_cart_quantity
    test_get_cart_with_items
    test_remove_from_cart
    test_get_empty_cart

    # Final summary
    print_section "Test Summary"
    echo -e "${GREEN}✓ All cart API tests completed${NC}"

    echo -e "\n${BLUE}Key API Endpoints Tested:${NC}"
    echo "• POST $MARKETPLACE_ENDPOINT/cart/add/ - Add item to cart"
    echo "• POST $MARKETPLACE_ENDPOINT/cart/update-quantity/ - Update item quantity"
    echo "• GET $MARKETPLACE_ENDPOINT/cart/ - Get cart contents"

    echo -e "\n${GREEN}Testing completed!${NC}"
}

# Run the main function
main "$@"
