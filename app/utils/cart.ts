import { CartItem } from '@/types/marketplace';

/** Quantity of a product already in the cart (0 when absent). */
export function getCartQuantity(cart: CartItem[], productId: number): number {
  return cart.find((item) => item.product.id === productId)?.quantity ?? 0;
}

/**
 * Whether one more unit of a product can be added.
 *
 * `availableStock` is the backend's stock minus reservations. An unknown
 * value is treated as unavailable rather than unlimited.
 */
export function canAddToCart(
  availableStock: number | undefined,
  quantityInCart: number
): boolean {
  const available = availableStock ?? 0;
  return quantityInCart + 1 <= available;
}
