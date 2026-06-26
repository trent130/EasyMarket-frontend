// Simplified Payment API using unified service
import { paymentsApi } from './unified';
import {
  InitiatePaymentInput,
  MpesaPaymentRequest,
  Payment,
  PaymentIntent,
  PaymentMethod,
  PaymentReceipt,
  PaymentStatus,
  PaymentVerification,
  RefundRequest,
  StatusCacheEntry,
  Transaction
} from '@/types/payment';
import { handleApiError } from '@/utils/errorHandling';
import { PaymentResponse } from '@/types/payment';

// Constants for configuration
const POLL_MAX_ATTEMPTS = 24; // 2 minutes total with exponential backoff
const POLL_MAX_DELAY = 10000; // 10 seconds
const POLL_BASE_DELAY = 1000; // 1 second
const CACHE_TTL = 5000; // Cache valid for 5 seconds

// Error messages
const ERROR_MESSAGES = {
  PAYMENT_TIMEOUT: 'Payment timeout. Please try again.',
  PAYMENT_FAILED: 'Payment failed. Please try again.',
  VERIFICATION_FAILED: 'Failed to verify payment status',
  RECEIPT_FAILED: 'Failed to fetch receipt',
  REFUND_FAILED: 'Refund request failed',
  HISTORY_FAILED: 'Failed to fetch payment history',
} as const;

// Create a singleton cache instance
const statusCache = new Map<string, StatusCacheEntry>();

// Helper function to check if status is final
const isFinalStatus = (status: PaymentStatus): boolean =>
  status === 'completed' || status === 'failed';

// Simplified Payment API service
export const paymentApiService = {
  // Payment methods
  async getPaymentMethods(): Promise<PaymentMethod[]> {
    try {
      const response = await paymentsApi.list();
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async addPaymentMethod(data: any): Promise<PaymentMethod> {
    try {
      const response = await paymentsApi.create(data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async removePaymentMethod(id: number): Promise<void> {
    try {
      await paymentsApi.delete(id);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // Payment operations
  async initiatePayment(data: InitiatePaymentInput): Promise<PaymentIntent> {
    try {
      const response = await paymentsApi.initiate(data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async verifyPayment(data: PaymentVerification): Promise<Payment> {
    try {
      const response = await paymentsApi.verify(data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getPaymentStatus(): Promise<PaymentStatus> {
    try {
      const response = await paymentsApi.getStatus();
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getReceipt(transactionId: string | number): Promise<PaymentReceipt> {
    try {
      const response = await paymentsApi.getReceipt(transactionId);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getPaymentReceipt(transactionId: string): Promise<PaymentReceipt> {
    try {
      const response = await paymentsApi.getReceipt(transactionId);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async refund(data: RefundRequest): Promise<Transaction> {
    try {
      const id = (data as any).id ?? (data as any).transaction_id;
      const response = await paymentsApi.refund(id, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getPaymentHistory(): Promise<Transaction[]> {
    try {
      const response = await paymentsApi.getHistory();
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // M-Pesa specific operations
  async mpesaStkPush(data: MpesaPaymentRequest): Promise<PaymentResponse> {
    try {
      const response = await paymentsApi.mpesaStkPush(data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async mpesaQuery(data: any): Promise<PaymentResponse> {
    try {
      const response = await paymentsApi.mpesaQuery(data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // Utility methods
  async pollPaymentStatus(paymentId: string, maxAttempts: number = POLL_MAX_ATTEMPTS): Promise<PaymentStatus> {
    let attempts = 0;
    let delay = POLL_BASE_DELAY;

    while (attempts < maxAttempts) {
      try {
        const status = await this.getPaymentStatus();
        
        if (isFinalStatus(status)) {
          return status;
        }

        // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, delay));
        delay = Math.min(delay * 2, POLL_MAX_DELAY);
        attempts++;
      } catch {
        if (attempts === maxAttempts - 1) {
          throw new Error(ERROR_MESSAGES.PAYMENT_TIMEOUT);
        }
        attempts++;
        delay = Math.min(delay * 2, POLL_MAX_DELAY);
      }
    }

    throw new Error(ERROR_MESSAGES.PAYMENT_TIMEOUT);
  },

  // Cache management
  getCachedStatus(paymentId: string): PaymentStatus | null {
    const cached = statusCache.get(paymentId);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return cached.status;
    }
    return null;
  },

  setCachedStatus(paymentId: string, status: PaymentStatus): void {
    statusCache.set(paymentId, {
      status,
      timestamp: Date.now()
    });
  },

  clearCache(): void {
    statusCache.clear();
  }
};

// Export individual functions for backward compatibility
export const {
  getPaymentMethods,
  addPaymentMethod,
  removePaymentMethod,
  initiatePayment,
  verifyPayment,
  getPaymentStatus,
  getReceipt,
  getPaymentReceipt,
  refund,
  getPaymentHistory,
  mpesaStkPush,
  mpesaQuery,
  pollPaymentStatus,
  getCachedStatus,
  setCachedStatus,
  clearCache
} = paymentApiService;

// Export the service as default
export default paymentApiService;