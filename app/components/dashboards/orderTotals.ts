import ordersApiService from '@/services/api/orders';

/** Upper bound so a malformed pagination payload cannot trigger endless requests. */
const MAX_ORDER_PAGES = 50;
export const ORDERS_PER_PAGE = 100;

/**
 * Walk every page of the current user's orders so totals are not capped to the
 * first page. `getOrders` normalises DRF pagination into `data` + `meta`, but
 * the backend may ignore `page_size`, so we keep requesting pages until the
 * reported total is reached instead of trusting a computed page count.
 */
export const fetchAllOrders = async () => {
  const firstPage = await ordersApiService.getOrders({ page: 1, per_page: ORDERS_PER_PAGE });
  const orders = [...firstPage.data];
  const total = firstPage.meta.total;

  let page = 2;
  while (orders.length < total && page <= MAX_ORDER_PAGES) {
    const nextPage = await ordersApiService.getOrders({ page, per_page: ORDERS_PER_PAGE });
    if (nextPage.data.length === 0) break;
    orders.push(...nextPage.data);
    page += 1;
  }

  return { orders, total };
};
