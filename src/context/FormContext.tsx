import { useState, useCallback, useMemo, type ReactNode } from 'react';
import type { FormField, FieldType, TextField, NumberField, GroupField } from '../types/form';
import { FormContext } from './FormContextDef';

function createField(type: FieldType): FormField {
  const id = crypto.randomUUID();

  switch (type) {
    case 'text':
      return { id, type: 'text', label: '', required: false } as TextField;
    case 'number':
      return { id, type: 'number', label: '', required: false } as NumberField;
    case 'group':
      return { id, type: 'group', label: '', children: [] } as GroupField;
  }
}

function updateFieldInList(fields: FormField[], id: string, updates: Partial<FormField>): FormField[] {
  return fields.map((field) => {
    if (field.id === id) {
      return { ...field, ...updates } as FormField;
    }
    if (field.type === 'group') {
      return {
        ...field,
        children: updateFieldInList(field.children, id, updates),
      };
    }
    return field;
  });
}

function deleteFieldFromList(fields: FormField[], id: string): FormField[] {
  return fields
    .filter((field) => field.id !== id)
    .map((field) => {
      if (field.type === 'group') {
        return {
          ...field,
          children: deleteFieldFromList(field.children, id),
        };
      }
      return field;
    });
}

function addFieldToList(fields: FormField[], newField: FormField, parentId?: string): FormField[] {
  if (!parentId) {
    return [...fields, newField];
  }

  return fields.map((field) => {
    if (field.id === parentId && field.type === 'group') {
      return {
        ...field,
        children: [...field.children, newField],
      };
    }
    if (field.type === 'group') {
      return {
        ...field,
        children: addFieldToList(field.children, newField, parentId),
      };
    }
    return field;
  });
}

function moveFieldInList(
  fields: FormField[],
  id: string,
  direction: 'up' | 'down',
  parentId?: string
): FormField[] {
  // If we have a parentId, we need to find that parent and move within its children
  if (parentId) {
    return fields.map((field) => {
      if (field.id === parentId && field.type === 'group') {
        return {
          ...field,
          children: moveFieldInList(field.children, id, direction),
        };
      }
      if (field.type === 'group') {
        return {
          ...field,
          children: moveFieldInList(field.children, id, direction, parentId),
        };
      }
      return field;
    });
  }

  // Move within the current list
  const index = fields.findIndex((f) => f.id === id);
  if (index === -1) {
    // Field not in this level, check nested groups
    return fields.map((field) => {
      if (field.type === 'group') {
        return {
          ...field,
          children: moveFieldInList(field.children, id, direction),
        };
      }
      return field;
    });
  }

  const newIndex = direction === 'up' ? index - 1 : index + 1;
  if (newIndex < 0 || newIndex >= fields.length) {
    return fields;
  }

  const newFields = [...fields];
  const [removed] = newFields.splice(index, 1);
  newFields.splice(newIndex, 0, removed);
  return newFields;
}

interface FormProviderProps {
  children: ReactNode;
}

export function FormProvider({ children }: FormProviderProps) {
  const [fields, setFields] = useState<FormField[]>([]);

  const addField = useCallback((type: FieldType, parentId?: string) => {
    const newField = createField(type);
    setFields((prev) => addFieldToList(prev, newField, parentId));
  }, []);

  const updateField = useCallback((id: string, updates: Partial<FormField>) => {
    setFields((prev) => updateFieldInList(prev, id, updates));
  }, []);

  const deleteField = useCallback((id: string) => {
    setFields((prev) => deleteFieldFromList(prev, id));
  }, []);

  const moveField = useCallback((id: string, direction: 'up' | 'down', parentId?: string) => {
    setFields((prev) => moveFieldInList(prev, id, direction, parentId));
  }, []);

  const value = useMemo(
    () => ({
      fields,
      addField,
      updateField,
      deleteField,
      moveField,
      setFields,
    }),
    [fields, addField, updateField, deleteField, moveField]
  );

  return <FormContext.Provider value={value}>{children}</FormContext.Provider>;
}
