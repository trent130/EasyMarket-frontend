'use client';

import { useCallback, useState } from 'react';
import paymentApiService from '@/services/api/payment';
import type { Transaction } from '@/types/payment';
import { getErrorMessage } from '../_lib/settings';

export type TransactionsState = ReturnType<typeof useTransactions>;

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[] | null>(null);
  const [transactionsError, setTransactionsError] = useState<string | null>(null);

  const loadTransactions = useCallback(async () => {
    setTransactionsError(null);
    try {
      setTransactions(await paymentApiService.getTransactions());
    } catch (error) {
      setTransactions(null);
      setTransactionsError(getErrorMessage(error, 'Failed to load transactions.'));
    }
  }, []);

  return { transactions, transactionsError, loadTransactions };
}
