import { Box, Divider, Stack, Typography } from '@mui/material';
import { LoadingState } from '@/components/LoadingState';
import { ErrorState } from '@/components/ui/error-state';
import { formatPrice } from '@/lib/utils';
import { formatDateTime } from '../_lib/settings';
import type { TransactionsState } from '../_hooks/useTransactions';

interface PaymentTabProps {
  transactions: TransactionsState;
}

export function PaymentTab({ transactions }: PaymentTabProps) {
  const { transactions: items, transactionsError, loadTransactions } = transactions;

  return (
    <>
      <Box>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          Payment methods
        </Typography>
        <Typography variant="body2" color="text.secondary">
          No saved payment methods. Checkout payments are made with M-Pesa.
        </Typography>
      </Box>

      <Divider />

      <Box>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          Recent transactions
        </Typography>
        {transactionsError && (
          <Box sx={{ mb: 2 }}>
            <ErrorState message={transactionsError} onRetry={() => void loadTransactions()} />
          </Box>
        )}
        {items === null ? (
          !transactionsError && <LoadingState size="sm" className="justify-start" />
        ) : items.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No transactions yet.
          </Typography>
        ) : (
          <Stack spacing={1.5}>
            {items.slice(0, 5).map((transaction) => (
              <Box
                key={transaction.id}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  p: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2,
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" noWrap title={transaction.transaction_id}>
                    {transaction.description || transaction.transaction_id}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {formatDateTime(transaction.timestamp)} ·{' '}
                    {transaction.status_display ?? transaction.status}
                  </Typography>
                </Box>
                <Typography variant="body2" className="font-mono" fontWeight={600}>
                  {formatPrice(Number(transaction.amount))}
                </Typography>
              </Box>
            ))}
          </Stack>
        )}
      </Box>
    </>
  );
}
