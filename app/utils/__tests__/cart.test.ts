import { describe, expect, it } from 'vitest';
import { CartItem } from '@/types/marketplace';
import { Product } from '@/types/product';
import { canAddToCart, canBuyProduct, getCartQuantity } from '../cart';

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

describe('canBuyProduct', () => {
  it('blocks the viewer from buying their own listing', () => {
    expect(canBuyProduct(7, 7, 10, 0)).toBe(false);
    expect(canBuyProduct('abc-uuid', 'abc-uuid', 10, 0)).toBe(false);
  });

  it('allows another seller\'s listing when stock allows', () => {
    expect(canBuyProduct(7, 8, 3, 0)).toBe(true);
    expect(canBuyProduct(7, 8, 1, 1)).toBe(false);
  });

  it('falls back to the stock gate when the seller is unknown', () => {
    expect(canBuyProduct(7, undefined, 3, 0)).toBe(true);
    expect(canBuyProduct(undefined, 7, 0, 0)).toBe(false);
  });
});
