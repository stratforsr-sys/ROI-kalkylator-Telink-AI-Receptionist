'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { parseSwedishNumber } from '@/lib/formatting';

interface NumberFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  error?: string;
  suffix?: string; // "kr", "%", etc.
  helperText?: string;
  min?: number;
  max?: number;
  step?: number;
  integer?: boolean;
  id: string;
  required?: boolean;
}

export function NumberField({
  label,
  value,
  onChange,
  error,
  suffix,
  helperText,
  min,
  max,
  step = 1,
  integer = false,
  id,
  required = false,
}: NumberFieldProps) {
  const [displayValue, setDisplayValue] = useState(value.toString());
  const [touched, setTouched] = useState(false);

  // Update display value when prop value changes
  useEffect(() => {
    setDisplayValue(value.toString());
  }, [value]);

  const handleBlur = () => {
    setTouched(true);
    const parsed = parseSwedishNumber(displayValue);

    // Apply constraints
    let finalValue = parsed;
    if (min !== undefined && finalValue < min) finalValue = min;
    if (max !== undefined && finalValue > max) finalValue = max;
    if (integer) finalValue = Math.round(finalValue);

    onChange(finalValue);
    setDisplayValue(finalValue.toString());
  };

  const showError = touched && error;

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode={integer ? 'numeric' : 'decimal'}
          value={displayValue}
          onChange={(e) => setDisplayValue(e.target.value)}
          onBlur={handleBlur}
          className={cn(
            'w-full px-4 py-3 rounded-lg',
            'bg-white',
            'border-2 transition-colors',
            'text-gray-900 placeholder-gray-400',
            'focus-ring',
            showError ? 'border-red-400' : 'border-gray-300 focus:border-green-500'
          )}
          aria-invalid={showError ? 'true' : 'false'}
          aria-describedby={
            showError ? `${id}-error` : helperText ? `${id}-helper` : undefined
          }
        />

        {suffix && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-green-600 font-medium pointer-events-none">
            {suffix}
          </span>
        )}
      </div>

      {helperText && !showError && (
        <p id={`${id}-helper`} className="text-sm text-gray-600">
          {helperText}
        </p>
      )}

      {showError && (
        <p
          id={`${id}-error`}
          className="text-sm text-red-600 flex items-center gap-2"
          role="alert"
        >
          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
