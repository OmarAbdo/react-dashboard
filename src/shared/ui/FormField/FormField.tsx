import React from 'react';
import { Input, type InputProps } from '../Input/Input';

interface FormFieldProps extends InputProps {
  label: string;
  error?: string;
}

export const FormField = React.forwardRef<HTMLInputElement, FormFieldProps>(
  ({ label, error, ...props }, ref) => (
    <div className="mb-4">
      <label className="block text-gray-700 text-sm font-bold mb-2">{label}</label>
      <Input ref={ref} {...props} />
      {error && <p className="text-red-500 text-xs italic">{error}</p>}
    </div>
  )
);

FormField.displayName = 'FormField';
