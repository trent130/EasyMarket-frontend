// Payment API service using the unified service layer.
import { paymentsApi } from './unified';
import type {
  InitiatePaymentInput,
  MpesaPaymentRequest,
  PaymentReceipt,
  PaymentVerificationStatus,
  PaymentVerification,
  PaymentVerificationResponse,
  PaymentResponse,
  RefundRequest,
  RefundResponse,
  Transaction,
} from '@/types/payment';
import { handleApiError } from '@/utils/errorHandling';
import apiClient from '@/services/api-client';
import { toList } from './pagination';

const POLL_MAX_ATTEMPTS = 24;
const POLL_MAX_DELAY = 10000;
const POLL_BASE_DELAY = 1000;

const ERROR_MESSAGES = {
  PAYMENT_TIMEOUT: 'Payment timeout. Please try again.',
} as const;

const isFinalStatus = (status: PaymentVerificationStatus): boolean =>
  status === 'completed' || status === 'failed';

export const paymentApiService = {
  // Payment operations
  async initiatePayment(data: InitiatePaymentInput): Promise<PaymentResponse> {
    try {
      // paymentsApi.initiate() already returns response.data.
      return await paymentsApi.initiate(data);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async verifyPayment(data: PaymentVerification): Promise<PaymentVerificationResponse> {
    try {
      // paymentsApi.verify() already returns response.data.
      return await paymentsApi.verify(data);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getReceipt(transactionId: string | number): Promise<PaymentReceipt> {
    try {
      return await paymentsApi.getReceipt(transactionId);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getPaymentReceipt(transactionId: string): Promise<PaymentReceipt> {
    try {
      return await paymentsApi.getReceipt(transactionId);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async refund(data: RefundRequest): Promise<RefundResponse> {
    try {
      if (!data.transaction_id) {
        throw new Error('transaction_id is required to refund a payment.');
      }
      return await paymentsApi.refund(data.transaction_id, data);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getPaymentHistory(): Promise<Transaction[]> {
    try {
      const response = await paymentsApi.getHistory();
      return toList<Transaction>(response);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // Read-only transaction list used by the settings page's payment summary.
  async getTransactions(): Promise<Transaction[]> {
    try {
      const response = await apiClient.get('/payment/transactions/');
      return toList<Transaction>(response.data);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // M-Pesa specific operations
  async mpesaStkPush(data: MpesaPaymentRequest): Promise<PaymentResponse> {
    try {
      return await paymentsApi.mpesaStkPush(data);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async mpesaQuery(data: PaymentVerification): Promise<PaymentVerificationResponse> {
    try {
      return await paymentsApi.mpesaQuery(data);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Poll the transaction-specific verification endpoint.
   * The attempt limit is intentionally fixed; orderId is request data only.
   */
  async pollPaymentStatus(transactionId: string, orderId: number): Promise<PaymentVerificationStatus> {
    let delay = POLL_BASE_DELAY;

    for (let attempt = 0; attempt < POLL_MAX_ATTEMPTS; attempt += 1) {
      const response = await paymentApiService.verifyPayment({
        transaction_id: transactionId,
        order_id: orderId,
      });

      if (isFinalStatus(response.status)) {
        return response.status;
      }

      if (attempt < POLL_MAX_ATTEMPTS - 1) {
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay = Math.min(delay * 2, POLL_MAX_DELAY);
      }
    }

    throw new Error(ERROR_MESSAGES.PAYMENT_TIMEOUT);
  },
};

// Export individual functions for backward compatibility.
export const {
  initiatePayment,
  verifyPayment,
  getReceipt,
  getPaymentReceipt,
  refund,
  getPaymentHistory,
  getTransactions,
  mpesaStkPush,
  mpesaQuery,
  pollPaymentStatus,
} = paymentApiService;

export default paymentApiService;
