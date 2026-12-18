import apiClient from '@/services/api-client';
import { API_CONFIG } from '../config';
import { toList } from '../pagination';
import { handleApiError } from '@/utils/errorHandling';
import type {
  InitiatePaymentInput,
  PaymentReceipt,
  PaymentResponse,
  PaymentVerification,
  PaymentVerificationResponse,
  RefundRequest,
  RefundResponse,
  Transaction,
} from '@/types/payment';

export class PaymentsApiService {
  async initiate(data: InitiatePaymentInput): Promise<PaymentResponse> {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.PAYMENTS.INITIATE, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async verify(data: PaymentVerification): Promise<PaymentVerificationResponse> {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.PAYMENTS.VERIFY, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getReceipt(transactionId: string | number): Promise<PaymentReceipt> {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.PAYMENTS.RECEIPT(transactionId));
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async refund(transactionId: string | number, data?: RefundRequest): Promise<RefundResponse> {
    try {
      const response = await apiClient.post<RefundResponse>(API_CONFIG.ENDPOINTS.PAYMENTS.REFUND(transactionId), data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getHistory(): Promise<Transaction[]> {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.PAYMENTS.HISTORY);
      return toList<Transaction>(response.data);
    } catch (error) {
      throw handleApiError(error);
    }
  }

  // M-Pesa specific methods
  async mpesaStkPush(data: InitiatePaymentInput): Promise<PaymentResponse> {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.PAYMENTS.MPESA.STK_PUSH, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async mpesaQuery(data: PaymentVerification): Promise<PaymentVerificationResponse> {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.PAYMENTS.MPESA.QUERY, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}
