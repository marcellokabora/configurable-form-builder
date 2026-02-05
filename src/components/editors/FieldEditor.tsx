import { memo, useCallback } from 'react';
import type { FormField, FieldType } from '../../types/form';
import { useFormContext } from '../../context/useFormContext';

interface FieldEditorProps {
  field: FormField;
  index: number;
  total: number;
  parentId?: string;
}

export const FieldEditor = memo(function FieldEditor({ field, index, total, parentId }: FieldEditorProps) {
  const { updateField, deleteField, moveField } = useFormContext();

  const handleLabelChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      updateField(field.id, { label: e.target.value });
    },
    [field.id, updateField]
  );

  const handleRequiredChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      updateField(field.id, { required: e.target.checked });
    },
    [field.id, updateField]
  );

  const handleDelete = useCallback(() => {
    deleteField(field.id);
  }, [field.id, deleteField]);

  const handleMoveUp = useCallback(() => {
    moveField(field.id, 'up', parentId);
  }, [field.id, moveField, parentId]);

  const handleMoveDown = useCallback(() => {
    moveField(field.id, 'down', parentId);
  }, [field.id, moveField, parentId]);

  const canMoveUp = index > 0;
  const canMoveDown = index < total - 1;

  const fieldTypeLabel = field.type.charAt(0).toUpperCase() + field.type.slice(1);

  return (
    <div className="border border-gray-300 rounded-lg p-4 bg-white shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded">
          {fieldTypeLabel}
        </span>
        <div className="flex gap-1">
          <button
            onClick={handleMoveUp}
            disabled={!canMoveUp}
            className="px-2 py-1 text-sm bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded"
            title="Move up"
          >
            ↑
          </button>
          <button
            onClick={handleMoveDown}
            disabled={!canMoveDown}
            className="px-2 py-1 text-sm bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded"
            title="Move down"
          >
            ↓
          </button>
          <button
            onClick={handleDelete}
            className="px-2 py-1 text-sm bg-red-100 hover:bg-red-200 text-red-700 rounded"
            title="Delete"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Label</label>
          <input
            type="text"
            value={field.label}
            onChange={handleLabelChange}
            placeholder="Enter field label"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {field.type !== 'group' && (
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id={`required-${field.id}`}
              checked={field.required}
              onChange={handleRequiredChange}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor={`required-${field.id}`} className="text-sm text-gray-700">
              Required
            </label>
          </div>
        )}

        {field.type === 'number' && <NumberFieldOptions field={field} />}
        {field.type === 'group' && <GroupFieldOptions field={field} />}
      </div>
    </div>
  );
});

interface NumberFieldOptionsProps {
  field: Extract<FormField, { type: 'number' }>;
}

const NumberFieldOptions = memo(function NumberFieldOptions({ field }: NumberFieldOptionsProps) {
  const { updateField } = useFormContext();

  const handleMinChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value === '' ? undefined : Number(e.target.value);
      updateField(field.id, { min: value });
    },
    [field.id, updateField]
  );

  const handleMaxChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value === '' ? undefined : Number(e.target.value);
      updateField(field.id, { max: value });
    },
    [field.id, updateField]
  );

  return (
    <div className="flex gap-4">
      <div className="flex-1">
        <label className="block text-sm font-medium text-gray-700 mb-1">Min</label>
        <input
          type="number"
          value={field.min ?? ''}
          onChange={handleMinChange}
          placeholder="No min"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
      <div className="flex-1">
        <label className="block text-sm font-medium text-gray-700 mb-1">Max</label>
        <input
          type="number"
          value={field.max ?? ''}
          onChange={handleMaxChange}
          placeholder="No max"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
    </div>
  );
});

interface GroupFieldOptionsProps {
  field: Extract<FormField, { type: 'group' }>;
}

const GroupFieldOptions = memo(function GroupFieldOptions({ field }: GroupFieldOptionsProps) {
  const { addField } = useFormContext();

  const handleAddField = useCallback(
    (type: FieldType) => {
      addField(type, field.id);
    },
    [addField, field.id]
  );

  return (
    <div className="mt-4 pl-4 border-l-2 border-blue-200">
      <div className="mb-3">
        <span className="text-sm font-medium text-gray-700">Child Fields</span>
        <div className="flex gap-2 mt-2">
          <button
            onClick={() => handleAddField('text')}
            className="px-3 py-1 text-sm bg-blue-100 hover:bg-blue-200 text-blue-700 rounded"
          >
            + Text
          </button>
          <button
            onClick={() => handleAddField('number')}
            className="px-3 py-1 text-sm bg-green-100 hover:bg-green-200 text-green-700 rounded"
          >
            + Number
          </button>
          <button
            onClick={() => handleAddField('group')}
            className="px-3 py-1 text-sm bg-purple-100 hover:bg-purple-200 text-purple-700 rounded"
          >
            + Group
          </button>
        </div>
      </div>

      {field.children.length === 0 ? (
        <p className="text-sm text-gray-500 italic">No child fields. Add one above.</p>
      ) : (
        <div className="space-y-3">
          {field.children.map((child, index) => (
            <FieldEditor
              key={child.id}
              field={child}
              index={index}
              total={field.children.length}
              parentId={field.id}
            />
          ))}
        </div>
      )}
    </div>
  );
});
