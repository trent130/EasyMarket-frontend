import ordersApiService from '@/services/api/orders';

/** Upper bound so a malformed pagination payload cannot trigger endless requests. */
const MAX_ORDER_PAGES = 20;
export const ORDERS_PER_PAGE = 100;

/**
 * Walk every page of the current user's orders so totals are not capped to the
 * first page. `getOrders` normalises DRF pagination into `data` + `meta`.
 */
export const fetchAllOrders = async () => {
  const firstPage = await ordersApiService.getOrders({ page: 1, per_page: ORDERS_PER_PAGE });
  const orders = [...firstPage.data];
  const lastPage = Math.min(firstPage.meta.last_page, MAX_ORDER_PAGES);

  for (let page = 2; page <= lastPage; page += 1) {
    const nextPage = await ordersApiService.getOrders({ page, per_page: ORDERS_PER_PAGE });
    orders.push(...nextPage.data);
  }

  return { orders, total: firstPage.meta.total };
};
