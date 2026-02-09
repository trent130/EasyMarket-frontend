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
        console.log('Conditions response:', response);
        console.log('Response type:', typeof response);
        console.log('Response.conditions:', response?.conditions);
        console.log('Is array?:', Array.isArray(response?.conditions));
        
        if (!response || !response.conditions || !Array.isArray(response.conditions)) {
          console.error('Invalid response format:', response);
          throw new Error('Invalid response format');
        }
        
        setConditions(response.conditions);
        setError(null);
        console.log('Conditions set successfully:', response.conditions);
      } catch (err) {
        console.error('Error fetching conditions:', err);
        console.error('Error details:', JSON.stringify(err, null, 2));
        setError('Failed to load conditions');
        setConditions([]);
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
          appearance-none cursor-pointer
          ${className}
        `}
        style={{ minHeight: '42px' }}
      >
        {!required && (
          <option value="">{placeholder}</option>
        )}
        {ensureArray(conditions).map((condition) => (
          <option key={condition.value} value={condition.value} className="py-2">
            {condition.label || condition.display_name}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-muted-foreground">
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
      {error && (
        <p className="mt-1 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};

export default ProductConditionSelect;
