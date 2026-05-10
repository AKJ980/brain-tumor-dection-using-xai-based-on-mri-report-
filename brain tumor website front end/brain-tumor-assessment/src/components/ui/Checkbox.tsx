import React, { InputHTMLAttributes, forwardRef } from 'react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  error?: string;
  helperText?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(({
  label,
  error,
  helperText,
  className = '',
  ...props
}, ref) => {
  return (
    <div className="flex items-start">
      <div className="flex items-center h-5">
        <input
          ref={ref}
          type="checkbox"
          className={`
            h-4 w-4 text-medical-blue border-gray-300 rounded
            focus:ring-medical-blue focus:ring-2 focus:ring-offset-1
            transition-colors duration-200
            ${error ? 'border-medical-red' : ''}
            ${className}
          `}
          {...props}
        />
      </div>
      <div className="ml-3">
        <label className="text-sm font-medium text-gray-700">
          {label}
        </label>
        {error && (
          <p className="mt-1 text-sm text-medical-red">{error}</p>
        )}
        {helperText && !error && (
          <p className="mt-1 text-sm text-gray-500">{helperText}</p>
        )}
      </div>
    </div>
  );
});