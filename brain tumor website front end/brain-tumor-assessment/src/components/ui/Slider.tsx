import React, { InputHTMLAttributes, forwardRef } from 'react';

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  error?: string;
  helperText?: string;
  showValue?: boolean;
  valueLabel?: string;
  fullWidth?: boolean;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(({
  label,
  error,
  helperText,
  showValue = true,
  valueLabel,
  fullWidth = false,
  value,
  min = 0,
  max = 10,
  className = '',
  ...props
}, ref) => {
  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <div className={fullWidth ? 'w-full' : ''}>
      {label && (
        <div className="flex justify-between items-center mb-2">
          <label className="block text-sm font-medium text-gray-700">
            {label}
          </label>
          {showValue && (
            <span className="text-sm font-semibold text-medical-blue">
              {value}{valueLabel && ` ${valueLabel}`}
            </span>
          )}
        </div>
      )}
      
      <div className="relative">
        <input
          ref={ref}
          type="range"
          min={min}
          max={max}
          value={value}
          className={`
            ${widthClass}
            h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer
            slider-thumb:appearance-none slider-thumb:h-5 slider-thumb:w-5
            slider-thumb:rounded-full slider-thumb:bg-medical-blue
            slider-thumb:cursor-pointer slider-thumb:shadow-md
            focus:outline-none focus:ring-2 focus:ring-medical-blue focus:ring-offset-1
            ${className}
          `}
          style={{
            background: `linear-gradient(to right, #2563eb 0%, #2563eb ${((Number(value) - Number(min)) / (Number(max) - Number(min))) * 100}%, #e5e7eb ${((Number(value) - Number(min)) / (Number(max) - Number(min))) * 100}%, #e5e7eb 100%)`
          }}
          {...props}
        />
        
        {/* Scale indicators */}
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>{min}</span>
          <span>{max}</span>
        </div>
      </div>

      {error && (
        <p className="mt-1 text-sm text-medical-red">{error}</p>
      )}
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500">{helperText}</p>
      )}
    </div>
  );
});