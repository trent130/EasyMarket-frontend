import type { Product } from '@/types/product';

export type ConditionInfo = {
  [K in Product['condition']]: {
    label: string;
    color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
  };
};

export const conditionInfo: ConditionInfo = {
  new: { label: 'New', color: 'success' },
  likeNew: { label: 'Like New', color: 'info' },
  good: { label: 'Good', color: 'primary' },
  fair: { label: 'Fair', color: 'warning' },
};
