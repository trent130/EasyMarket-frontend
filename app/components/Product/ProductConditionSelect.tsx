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
      <select disabled className={`${className} border-red-300`}>
        <option>Error loading conditions</option>
      </select>
    );
  }

  return (
    <div className="relative">
      <select
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        disabled={disabled}
        className={`
          w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
          disabled:bg-gray-100 disabled:cursor-not-allowed
          ${className}
        `}
      >
        {!required && (
          <option value="">{placeholder}</option>
        )}
        {ensureArray(conditions).map((condition) => (
          <option key={condition.value} value={condition.value}>
            {condition.display_name}
          </option>
        ))}
      </select>
      {error && (
        <p className="mt-1 text-sm text-red-600">
          {error} (using fallback options)
        </p>
      )}
    </div>
  );
};

// Alternative: Radio Button Component
interface ProductConditionRadioProps {
  value?: string;
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export const ProductConditionRadio: React.FC<ProductConditionRadioProps> = ({
  value,
  onChange,
  required = false,
  disabled = false,
  className = ""
}) => {
  const [conditions, setConditions] = useState<ProductConditionOption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConditions = async () => {
      try {
        const response = await productsApiService.getProductConditions();
        setConditions(ensureArray(response.conditions));
      } catch {
        const fallback = await productsApiService.getProductConditions();
        setConditions(ensureArray(fallback.conditions));
      } finally {
        setLoading(false);
      }
    };

    fetchConditions();
  }, []);

  if (loading) {
    return <div className="animate-pulse">Loading conditions...</div>;
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {ensureArray(conditions).map((condition) => (
        <label
          key={condition.value}
          className={`
            flex items-center space-x-2 cursor-pointer
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          <input
            type="radio"
            name="condition"
            value={condition.value}
            checked={value === condition.value}
            onChange={(e) => onChange(e.target.value)}
            required={required}
            disabled={disabled}
            className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
          />
          <span className="text-sm font-medium text-gray-700">
            {condition.display_name}
          </span>
        </label>
      ))}
    </div>
  );
};

// Filter Component for Search
interface ConditionFilterProps {
  selectedCondition?: string;
  onConditionChange: (condition: string) => void;
  showAllOption?: boolean;
}

export const ConditionFilter: React.FC<ConditionFilterProps> = ({
  selectedCondition,
  onConditionChange,
  showAllOption = true
}) => {
  const [conditions, setConditions] = useState<ProductConditionOption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConditions = async () => {
      try {
        const response = await productsApiService.getProductConditions();
        setConditions(ensureArray(response.conditions));
      } catch {
        const fallback = await productsApiService.getProductConditions();
        setConditions(ensureArray(fallback.conditions));
      } finally {
        setLoading(false);
      }
    };

    fetchConditions();
  }, []);

  if (loading) {
    return <div className="animate-pulse h-8 bg-gray-200 rounded"></div>;
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        Condition
      </label>
      <div className="flex flex-wrap gap-2">
        {showAllOption && (
          <button
            onClick={() => onConditionChange('')}
            className={`
              px-3 py-1 text-sm rounded-full border transition-colors
              ${!selectedCondition 
                ? 'bg-blue-500 text-white border-blue-500' 
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }
            `}
          >
            All
          </button>
        )}
        {ensureArray(conditions).map((condition) => (
          <button
            key={condition.value}
            onClick={() => onConditionChange(condition.value)}
            className={`
              px-3 py-1 text-sm rounded-full border transition-colors
              ${selectedCondition === condition.value
                ? 'bg-blue-500 text-white border-blue-500'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }
            `}
          >
            {condition.display_name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProductConditionSelect;
