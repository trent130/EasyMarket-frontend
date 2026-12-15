import apiClient, { getAccessToken } from '@/services/api-client';
import { API_CONFIG } from './config';
import { handleApiError } from '@/utils/errorHandling';
import { toPaginated } from './pagination';
import type {
    AdminOrder,
    AdminOrderFilters,
    AdminOrdersResponse,
    Order,
    OrderFilters,
    OrdersResponse,
    OrderStats,
    CreateOrderInput,
} from '@/types/orders';

/** Subset returned by the `track` action (OrderTrackingSerializer). */
export type OrderTracking = Pick<
    Order,
    'id' | 'reference' | 'status' | 'status_display' | 'payment_status' | 'created_at' | 'updated_at'
>;

function toDRFParams(filters: OrderFilters): Record<string, string | number> {
    const params: Record<string, string | number> = {};
    if (filters.page) params['page'] = filters.page;
    if (filters.per_page) params['page_size'] = filters.per_page;
    if (filters.status) params['status'] = filters.status;
    if (filters.search) params['search'] = filters.search;
    if (filters.start_date) params['start_date'] = filters.start_date;
    if (filters.end_date) params['end_date'] = filters.end_date;
    return params;
}

function toAdminDRFParams(filters: AdminOrderFilters): Record<string, string | number> {
    const params: Record<string, string | number> = {};
    if (filters.page) params['page'] = filters.page;
    if (filters.per_page) params['page_size'] = filters.per_page;
    if (filters.status) params['status'] = filters.status;
    if (filters.payment_status) params['payment_status'] = filters.payment_status;
    if (filters.start_date) params['start_date'] = filters.start_date;
    if (filters.end_date) params['end_date'] = filters.end_date;
    return params;
}

function normaliseDRFList(raw: unknown, perPage: number, page: number): OrdersResponse {
    // Handles both DRF PageNumberPagination ({ count, next, previous, results })
    // and a plain array, keeping the requested page when the API omits it.
    const { results, count, page: currentPage } = toPaginated<Order>(raw, page);
    return {
        data: results,
        meta: {
            current_page: currentPage,
            last_page: Math.max(1, Math.ceil(count / perPage)),
            per_page: perPage,
            total: count,
        },
    };
}

// Identical order requests that are still in flight, so a double-invoked
// dashboard effect does not hit the network twice. Keyed by the token as well
// so one session can never join another session's pending request.
const inFlightOrderRequests = new Map<string, Promise<OrdersResponse>>();

const ordersApiService = {
    async getOrders(filters: OrderFilters = {}): Promise<OrdersResponse> {
        const params = toDRFParams(filters);
        const requestKey = `${getAccessToken() ?? 'anonymous'}:${JSON.stringify(params)}`;
        const pending = inFlightOrderRequests.get(requestKey);
        if (pending) return pending;

        const request = (async () => {
            try {
                const { data } = await apiClient.get(API_CONFIG.ENDPOINTS.ORDERS.LIST, { params });
                return normaliseDRFList(data, filters.per_page ?? 10, filters.page ?? 1);
            } catch (error) {
                // Let callers render a real error state instead of a fake empty page.
                throw handleApiError(error);
            } finally {
                inFlightOrderRequests.delete(requestKey);
            }
        })();

        inFlightOrderRequests.set(requestKey, request);
        return request;
    },

    /**
     * Global order list for staff/admin accounts.
     * GET /admin/orders/ is IsAdminUser-scoped and returns
     * `{ results, total, page }` (AdminOrderSerializer), not the DRF envelope
     * used by /orders/orders/.
     */
    async getAdminOrders(filters: AdminOrderFilters = {}): Promise<AdminOrdersResponse> {
        const perPage = filters.per_page ?? 20;
        const page = filters.page ?? 1;
        try {
            const { data } = await apiClient.get(API_CONFIG.ENDPOINTS.ADMIN.ORDERS, {
                params: toAdminDRFParams(filters),
            });
            const { results, count, page: currentPage } = toPaginated<AdminOrder>(data, page);
            return {
                data: results,
                meta: {
                    current_page: currentPage,
                    last_page: Math.max(1, Math.ceil(count / perPage)),
                    per_page: perPage,
                    total: count,
                },
            };
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getOrder(id: number): Promise<Order> {
        try {
            const { data } = await apiClient.get(API_CONFIG.ENDPOINTS.ORDERS.DETAIL(id));
            return data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async createOrder(input: CreateOrderInput): Promise<Order> {
        try {
            const { data } = await apiClient.post(API_CONFIG.ENDPOINTS.ORDERS.CREATE, input);
            return data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async updateOrder(id: number, payload: Partial<Pick<Order, 'notes'>>): Promise<Order> {
        try {
            const { data } = await apiClient.patch(`${API_CONFIG.ENDPOINTS.ORDERS.LIST}${id}/`, payload);
            return data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async cancelOrder(id: number, reason: string): Promise<Order> {
        try {
            const { data } = await apiClient.post(API_CONFIG.ENDPOINTS.ORDERS.CANCEL(id), { reason });
            return data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async trackOrder(id: number): Promise<OrderTracking> {
        try {
            const { data } = await apiClient.get(API_CONFIG.ENDPOINTS.ORDERS.TRACK(id));
            return data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getOrderHistory(): Promise<Order[]> {
        try {
            const { data } = await apiClient.get(API_CONFIG.ENDPOINTS.ORDERS.HISTORY);
            return Array.isArray(data) ? data : (data.results ?? []);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getOrderStats(): Promise<OrderStats> {
        try {
            const { data } = await apiClient.get(API_CONFIG.ENDPOINTS.ORDERS.STATS);
            return data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async confirmDelivery(id: number): Promise<Order> {
        try {
            const { data } = await apiClient.post(
                `${API_CONFIG.ENDPOINTS.ORDERS.LIST}${id}/confirm_delivery/`,
            );
            return data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async requestRefund(id: number, reason: string): Promise<{ status: string; refund_id: number }> {
        try {
            const { data } = await apiClient.post(
                `${API_CONFIG.ENDPOINTS.ORDERS.LIST}${id}/request_refund/`,
                { reason },
            );
            return data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async deleteOrder(id: number): Promise<void> {
        try {
            await apiClient.delete(`${API_CONFIG.ENDPOINTS.ORDERS.LIST}${id}/`);
        } catch (error) {
            throw handleApiError(error);
        }
    },
};

export { ordersApiService };
export default ordersApiService;
