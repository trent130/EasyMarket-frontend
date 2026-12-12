// Payment API service using the unified service layer.
import { paymentsApi } from './unified';
import type {
  InitiatePaymentInput,
  MpesaPaymentRequest,
  PaymentMethod,
  PaymentReceipt,
  PaymentVerificationStatus,
  PaymentVerification,
  PaymentVerificationResponse,
  PaymentResponse,
  RefundRequest,
  Transaction,
} from '@/types/payment';
import { handleApiError } from '@/utils/errorHandling';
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
  // Payment methods
  async getPaymentMethods(): Promise<PaymentMethod[]> {
    try {
      const response = await paymentsApi.list();
      return Array.isArray(response) ? response : [];
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async addPaymentMethod(data: any): Promise<PaymentMethod> {
    try {
      // The unified service has already unwrapped Axios' response.
      return (await paymentsApi.create(data)) as unknown as PaymentMethod;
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

  async refund(data: RefundRequest): Promise<Transaction> {
    try {
      const id = (data as any).id ?? (data as any).transaction_id;
      return await paymentsApi.refund(id, data);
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
  getPaymentMethods,
  addPaymentMethod,
  removePaymentMethod,
  initiatePayment,
  verifyPayment,
  getReceipt,
  getPaymentReceipt,
  refund,
  getPaymentHistory,
  mpesaStkPush,
  mpesaQuery,
  pollPaymentStatus,
} = paymentApiService;

export default paymentApiService;
