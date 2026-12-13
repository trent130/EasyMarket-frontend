import { describe, expect, it } from 'vitest';
import { CartItem } from '@/types/marketplace';
import { Product } from '@/types/product';
import { canAddToCart, getCartQuantity } from '../cart';

const cartItem = (productId: number, quantity: number): CartItem => ({
  id: productId,
  product: { id: productId } as Product,
  quantity,
  price: 0,
  added_at: '',
});

describe('getCartQuantity', () => {
  it('returns the quantity of the matching product', () => {
    expect(getCartQuantity([cartItem(7, 3)], 7)).toBe(3);
  });

  it('returns 0 when the product is not in the cart', () => {
    expect(getCartQuantity([cartItem(7, 3)], 8)).toBe(0);
    expect(getCartQuantity([], 7)).toBe(0);
  });
});

describe('canAddToCart', () => {
  it('allows adding while the cart is below available stock', () => {
    expect(canAddToCart(3, 2)).toBe(true);
    expect(canAddToCart(1, 0)).toBe(true);
  });

  it('blocks adding when the cart already holds all available stock', () => {
    expect(canAddToCart(3, 3)).toBe(false);
    expect(canAddToCart(0, 0)).toBe(false);
  });

  it('treats unknown stock as unavailable', () => {
    expect(canAddToCart(undefined, 0)).toBe(false);
  });
});
