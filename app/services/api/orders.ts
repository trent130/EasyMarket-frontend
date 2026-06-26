import apiClient from '@/services/api-client';
import { API_CONFIG } from './config';
import { handleApiError } from '@/utils/errorHandling';
import type {
    Order,
    OrderFilters,
    OrdersResponse,
    OrderStats,
    CreateOrderInput,
} from '@/types/orders';

function toDRFParams(filters: OrderFilters): Record<string, any> {
    const params: Record<string, any> = {};
    if (filters.page) params['page'] = filters.page;
    if (filters.per_page) params['page_size'] = filters.per_page;
    if (filters.status) params['status'] = filters.status;
    if (filters.search) params['search'] = filters.search;
    if (filters.start_date) params['start_date'] = filters.start_date;
    if (filters.end_date) params['end_date'] = filters.end_date;
    return params;
}

function normaliseDRFList(raw: any, perPage: number): OrdersResponse {
    if (Array.isArray(raw)) {
        return {
            data: raw,
            meta: { current_page: 1, last_page: 1, per_page: raw.length, total: raw.length },
        };
    }
    // DRF PageNumberPagination: { count, next, previous, results }
    if (raw && 'results' in raw) {
        const total: number = raw.count ?? raw.results.length;
        return {
            data: raw.results,
            meta: {
                current_page: 1,
                last_page: Math.ceil(total / perPage) || 1,
                per_page: perPage,
                total,
            },
        };
    }
    return { data: [], meta: { current_page: 1, last_page: 1, per_page: perPage, total: 0 } };
}

const ordersApiService = {
    async getOrders(filters: OrderFilters = {}): Promise<OrdersResponse> {
        try {
            const { data } = await apiClient.get(API_CONFIG.ENDPOINTS.ORDERS.LIST, {
                params: toDRFParams(filters),
            });
            return normaliseDRFList(data, filters.per_page ?? 10);
        } catch (error) {
            console.error('Orders fetch error:', error);
            return {
                data: [],
                meta: { current_page: 1, last_page: 1, per_page: 10, total: 0 },
            };
        }
    },

    async getOrder(id: number): Promise<Order> {
        try {
            const { data } = await apiClient.get(`${API_CONFIG.ENDPOINTS.ORDERS.LIST}${id}/`);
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

    async trackOrder(id: number): Promise<Order> {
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
