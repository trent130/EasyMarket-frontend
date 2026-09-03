export interface PaymentMethod {
  id: number;
  type: "mpesa" | "card" | "bank";
  is_default: boolean;
  details: {
    last4?: string;
    brand?: string;
    phone_number?: string;
    bank_name?: string;
  };
}

export type PaymentStatus = "pending" | "completed" | "failed" | "refunded";
export type PaymentVerificationStatus = Exclude<PaymentStatus, "refunded">;

/** The canonical payload for initiating an M-Pesa payment. */
export interface MpesaPaymentRequest {
  phone_number: string;
  order_id: number;
}

/** Kept as the service's existing input name for compatibility. */
export type InitiatePaymentInput = MpesaPaymentRequest;

/** The response returned by POST /payment/mpesa/. */
export interface PaymentResponse {
  message: string;
  transaction_id: string;
  checkout_request_id: string;
  status: "pending";
}

/** The canonical payload for POST /payment/verify/. */
export interface PaymentVerification {
  transaction_id: string;
  order_id: number;
}

/** The response returned by POST /payment/verify/. */
export interface PaymentVerificationResponse {
  status: PaymentVerificationStatus;
  message?: string;
}

export interface Transaction {
  id: number;
  order_id: number;
  amount: number;
  currency: string;
  payment_method: string;
  status: PaymentStatus;
  transaction_id: string;
  created_at: string;
  updated_at: string;
  checkout_request_id?: string;
  payment_details?: Record<string, unknown>;
}

export interface RefundRequest {
  amount?: number;
  reason: string;
}

export interface PaymentReceipt {
  id: number;
  transaction_id: string;
  amount: number | string;
  payment_method: string;
  status: PaymentStatus;
  customer_name: string;
  payment_method_details: {
    type: string;
    phone?: string;
  } | null;
  timestamp: string;
  description: string;
}

/** Legacy payment shape retained for callers outside the checkout flow. */
export interface Payment {
  id: number;
  orderId: number;
  amount: number;
  currency: string;
  paymentMethod: string;
  paymentDate: string;
  status: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}

/** Legacy payment-intent shape retained for callers outside the checkout flow. */
export interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  clientSecret: string;
  paymentIntentId: string;
}

export interface PaymentFormProps {
  orderId: number;
  amount: number;
  onSuccess: (transactionId: string) => void;
  onError: (error: string) => void;
}
