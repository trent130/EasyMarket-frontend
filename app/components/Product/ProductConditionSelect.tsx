import React, { useState, useEffect } from 'react';
import { productsApiService } from '@/services/api/products';
import { ProductConditionOption } from '@/types/product';
import { ensureArray } from '@/utils/arrayUtils';

interface ProductConditionSelectProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export const ProductConditionSelect: React.FC<ProductConditionSelectProps> = ({
  value,
  onChange,
  placeholder = "Select condition",
  required = false,
  disabled = false,
  className = ""
}) => {
  const [conditions, setConditions] = useState<ProductConditionOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const selectId = React.useId();

  useEffect(() => {
    const fetchConditions = async () => {
      try {
        setLoading(true);
        const response = await productsApiService.getProductConditions();
        setConditions(ensureArray(response.conditions));
        setError(null);
      } catch {
        setError('Failed to load conditions');
        // Use fallback conditions
        const fallback = await productsApiService.getProductConditions();
        setConditions(ensureArray(fallback.conditions));
      } finally {
        setLoading(false);
      }
    };

    fetchConditions();
  }, []);

  if (loading) {
    return (
      <select disabled className={`${className} opacity-50`}>
        <option>Loading conditions...</option>
      </select>
    );
  }

  if (error && conditions.length === 0) {
    return (
      <select disabled className={`${className} border-destructive`}>
        <option>Error loading conditions</option>
      </select>
    );
  }

  return (
    <div className="relative">
      <select
        id={selectId}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        disabled={disabled}
        className={`
          w-full px-3 py-2 border border-input rounded-md shadow-sm bg-background
          focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary
          disabled:bg-muted disabled:cursor-not-allowed
          ${className}
        `}
      >
        {!required && (
          <option value="">{placeholder}</option>
        )}
        {ensureArray(conditions).map((condition) => (
          <option key={condition.value} value={condition.value}>
            {condition.label || condition.display_name}
          </option>
        ))}
      </select>
      {error && (
        <p className="mt-1 text-sm text-destructive">
          {error} (using fallback options)
        </p>
      )}
    </div>
  );
};

export default ProductConditionSelect;
