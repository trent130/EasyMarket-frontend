import { CartItem } from '@/types/marketplace';
import { isViewerSeller, SellerUserId, ViewerId } from './cardActions';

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

/**
 * Whether the viewer can buy one more unit of a listing.
 *
 * The viewer's own listing is never purchasable, whatever the stock says;
 * otherwise the normal stock gate applies.
 */
export function canBuyProduct(
  viewerId: ViewerId,
  sellerUserId: SellerUserId,
  availableStock: number | undefined,
  quantityInCart: number
): boolean {
  if (isViewerSeller(viewerId, sellerUserId)) return false;
  return canAddToCart(availableStock, quantityInCart);
}
