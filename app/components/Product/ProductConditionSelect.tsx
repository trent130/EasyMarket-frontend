import React, { useState, useEffect } from 'react';
import { productsApiService } from '@/services/api/products';
import { ProductConditionOption } from '@/types/product';
import { ensureArray } from '@/utils/arrayUtils';

interface ProductConditionSelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'value' | 'onChange' | 'required' | 'disabled' | 'className'> {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export const ProductConditionSelect = React.forwardRef<HTMLSelectElement, ProductConditionSelectProps>(
  ({
    value,
    onChange,
    placeholder = 'Select condition',
    required = false,
    disabled = false,
    className = '',
    id,
    ...selectProps
  }, ref) => {
    const [conditions, setConditions] = useState<ProductConditionOption[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const generatedId = React.useId();
    const selectId = id ?? generatedId;
    const errorId = `${selectId}-error`;
    const describedBy = [selectProps['aria-describedby'], error ? errorId : null]
      .filter(Boolean)
      .join(' ') || undefined;

    useEffect(() => {
      const fetchConditions = async () => {
        try {
          setLoading(true);
          const response = await productsApiService.getProductConditions();

          if (!response?.conditions || !Array.isArray(response.conditions)) {
            throw new Error('Invalid response format');
          }

          setConditions(response.conditions);
          setError(null);
        } catch (err) {
          console.error('Error fetching conditions:', err);
          setError('Failed to load conditions');
          setConditions([]);
        } finally {
          setLoading(false);
        }
      };

      fetchConditions();
    }, []);

    const sharedProps = {
      ...selectProps,
      id: selectId,
      ref,
      'aria-describedby': describedBy,
      'aria-invalid': selectProps['aria-invalid'] ?? Boolean(error),
    };

    if (loading) {
      return (
        <select
          {...sharedProps}
          disabled
          aria-label={selectProps['aria-label'] ?? 'Product condition'}
          className={`${className} min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base text-foreground opacity-70`}
        >
          <option>Loading conditions...</option>
        </select>
      );
    }

    if (error && conditions.length === 0) {
      return (
        <select
          {...sharedProps}
          disabled
          aria-label={selectProps['aria-label'] ?? 'Product condition'}
          className={`${className} min-h-11 w-full rounded-md border border-destructive bg-background px-3 py-2 text-base text-foreground`}
        >
          <option>Error loading conditions</option>
        </select>
      );
    }

    return (
      <div className="relative">
        <select
          {...sharedProps}
          value={value || ''}
          onChange={(event) => onChange(event.target.value)}
          required={required}
          disabled={disabled}
          className={`
            min-h-11 w-full cursor-pointer appearance-none rounded-md border border-input
            bg-background px-3 py-2 text-base text-foreground shadow-sm
            focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary
            disabled:cursor-not-allowed disabled:opacity-60
            ${className}
          `}
        >
          {!required && <option value="">{placeholder}</option>}
          {ensureArray(conditions).map((condition) => (
            <option key={condition.value} value={condition.value}>
              {condition.label || condition.display_name}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-muted-foreground" aria-hidden="true">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m19 9-7 7-7-7" />
          </svg>
        </div>
        {error && (
          <p id={errorId} role="alert" className="mt-1 text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    );
  },
);

ProductConditionSelect.displayName = 'ProductConditionSelect';

export default ProductConditionSelect;
