'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { paymentApiService } from '@/services/api/payment';
import type { MpesaPaymentRequest, PaymentFormProps } from '@/types/payment';

const getErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error ? error.message : fallback;

export function PaymentForm({ orderId, amount, onSuccess, onError }: PaymentFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MpesaPaymentRequest>();

  const validatePhone = (phone: string) => {
    const phoneRegex = /^254[17][0-9]{8}$/;
    if (!phoneRegex.test(phone)) {
      return 'Please enter a valid Safaricom/Airtel number (254XXXXXXXXX)';
    }
    return true;
  };

  const reportError = (message: string) => {
    setError(message);
    onError(message);
  };

  const onSubmit = async (data: MpesaPaymentRequest) => {
    const phoneValidation = validatePhone(data.phone_number);
    if (phoneValidation !== true) {
      setError(phoneValidation);
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const response = await paymentApiService.initiatePayment({
        phone_number: data.phone_number,
        order_id: orderId,
      });

      setIsProcessing(true);
      const status = await paymentApiService.pollPaymentStatus(
        response.transaction_id,
        orderId,
      );

      if (status === 'completed') {
        onSuccess(response.transaction_id);
        return;
      }

      reportError(
        status === 'failed'
          ? 'Payment failed. Please try again.'
          : 'Payment timeout. Please try again.',
      );
    } catch (paymentError: unknown) {
      reportError(getErrorMessage(paymentError, 'Payment initiation failed'));
    } finally {
      setIsProcessing(false);
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-foreground font-display">Payment</h2>
        <p className="text-muted-foreground">Amount: KES {amount.toFixed(2)}</p>
      </div>

      {error && (
        <div role="alert" className="bg-destructive/10 border border-destructive/30 text-destructive p-4 rounded-2xl">
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="phone_number" className="block text-sm font-medium text-muted-foreground">
            M-Pesa phone number
          </label>
          <input
            id="phone_number"
            type="text"
            inputMode="numeric"
            autoComplete="tel"
            aria-describedby={errors.phone_number ? 'phone-number-error' : undefined}
            className="min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="254XXXXXXXXX"
            {...register('phone_number', {
              required: 'Phone number is required',
              pattern: {
                value: /^254[17][0-9]{8}$/,
                message: 'Enter a valid Safaricom/Airtel number (254XXXXXXXXX)',
              },
            })}
          />
          {errors.phone_number && (
            <p id="phone-number-error" role="alert" className="text-sm text-destructive">
              {errors.phone_number.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          className={`min-h-11 w-full rounded-md px-4 py-2 text-primary-foreground font-medium ${
            isLoading
              ? 'bg-primary/60 cursor-not-allowed'
              : 'bg-primary hover:bg-primary/90'
          }`}
          disabled={isLoading}
          aria-busy={isLoading}
        >
          {isLoading ? (
            <div className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {isProcessing ? 'Processing Payment...' : 'Initiating Payment...'}
            </div>
          ) : (
            'Pay with M-Pesa'
          )}
        </button>
      </form>

      {isProcessing && (
        <div className="text-center text-sm text-muted-foreground" role="status" aria-live="polite">
          <p>Please check your phone for the M-Pesa prompt</p>
          <p>Enter your PIN to complete the payment</p>
        </div>
      )}
    </div>
  );
}
