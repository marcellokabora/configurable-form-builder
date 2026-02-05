import { memo, useState, useCallback } from 'react';
import type { FormField } from '../types/form';
import { useFormContext } from '../context/useFormContext';

interface TouchedState {
  [fieldId: string]: boolean;
}

interface FormValues {
  [fieldId: string]: string;
}

export const FormPreview = memo(function FormPreview() {
  const { fields } = useFormContext();
  const [touched, setTouched] = useState<TouchedState>({});
  const [values, setValues] = useState<FormValues>({});

  const handleBlur = useCallback((fieldId: string) => {
    setTouched((prev) => ({ ...prev, [fieldId]: true }));
  }, []);

  const handleChange = useCallback((fieldId: string, value: string) => {
    setValues((prev) => ({ ...prev, [fieldId]: value }));
  }, []);

  if (fields.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500">
        <svg
          className="w-16 h-16 mb-4 text-gray-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <p className="text-lg font-medium">No form to preview</p>
        <p className="text-sm">Add fields to see the live preview here</p>
      </div>
    );
  }

  return (
    <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
      <FieldList
        fields={fields}
        touched={touched}
        values={values}
        onBlur={handleBlur}
        onChange={handleChange}
      />
    </form>
  );
});

interface FieldListProps {
  fields: FormField[];
  touched: TouchedState;
  values: FormValues;
  onBlur: (fieldId: string) => void;
  onChange: (fieldId: string, value: string) => void;
}

const FieldList = memo(function FieldList({
  fields,
  touched,
  values,
  onBlur,
  onChange,
}: FieldListProps) {
  return (
    <>
      {fields.map((field) => (
        <PreviewField
          key={field.id}
          field={field}
          touched={touched}
          values={values}
          onBlur={onBlur}
          onChange={onChange}
        />
      ))}
    </>
  );
});

interface PreviewFieldProps {
  field: FormField;
  touched: TouchedState;
  values: FormValues;
  onBlur: (fieldId: string) => void;
  onChange: (fieldId: string, value: string) => void;
}

const PreviewField = memo(function PreviewField({
  field,
  touched,
  values,
  onBlur,
  onChange,
}: PreviewFieldProps) {
  const value = values[field.id] ?? '';
  const isTouched = touched[field.id] ?? false;

  const getValidationError = (): string | null => {
    if (!isTouched) return null;

    if (field.type !== 'group' && field.required && !value.trim()) {
      return 'This field is required';
    }

    if (field.type === 'number' && value) {
      const num = Number(value);
      if (isNaN(num)) {
        return 'Please enter a valid number';
      }
      if (field.min !== undefined && num < field.min) {
        return `Value must be at least ${field.min}`;
      }
      if (field.max !== undefined && num > field.max) {
        return `Value must be at most ${field.max}`;
      }
    }

    return null;
  };

  const error = getValidationError();
  const label = field.label || `Untitled ${field.type} field`;

  if (field.type === 'group') {
    return (
      <fieldset className="border border-gray-200 rounded-lg p-4 bg-gray-50">
        <legend className="px-2 text-sm font-medium text-gray-700">
          {label}
        </legend>
        {field.children.length === 0 ? (
          <p className="text-sm text-gray-500 italic">Empty group</p>
        ) : (
          <div className="space-y-4 mt-2">
            <FieldList
              fields={field.children}
              touched={touched}
              values={values}
              onBlur={onBlur}
              onChange={onChange}
            />
          </div>
        )}
      </fieldset>
    );
  }

  const inputType = field.type === 'number' ? 'number' : 'text';

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {field.required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input
        type={inputType}
        value={value}
        onChange={(e) => onChange(field.id, e.target.value)}
        onBlur={() => onBlur(field.id)}
        min={field.type === 'number' ? field.min : undefined}
        max={field.type === 'number' ? field.max : undefined}
        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
          error ? 'border-red-500 bg-red-50' : 'border-gray-300'
        }`}
      />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
});
