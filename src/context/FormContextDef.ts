import { createContext } from 'react';
import type { FormField, FieldType } from '../types/form';

export interface FormContextType {
    fields: FormField[];
    addField: (type: FieldType, parentId?: string) => void;
    updateField: (id: string, updates: Partial<FormField>) => void;
    deleteField: (id: string) => void;
    moveField: (id: string, direction: 'up' | 'down', parentId?: string) => void;
    setFields: (fields: FormField[]) => void;
}

export const FormContext = createContext<FormContextType | null>(null);
