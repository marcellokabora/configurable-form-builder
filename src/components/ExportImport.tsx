import { memo, useState, useCallback } from 'react';
import { useFormContext } from '../context/useFormContext';
import type { FormField } from '../types/form';

export const ExportImport = memo(function ExportImport() {
  const { fields, setFields } = useFormContext();
  const [showExportModal, setShowExportModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [showImportSection, setShowImportSection] = useState(false);

  const handleExport = useCallback(() => {
    setShowExportModal(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setShowExportModal(false);
  }, []);

  const handleImport = useCallback(() => {
    setImportError(null);
    try {
      const parsed = JSON.parse(importText);
      if (!isValidFormConfig(parsed)) {
        setImportError('Invalid form configuration structure');
        return;
      }
      setFields(parsed.fields);
      setImportText('');
      setShowImportSection(false);
    } catch {
      setImportError('Invalid JSON format');
    }
  }, [importText, setFields]);

  const exportJson = JSON.stringify({ fields }, null, 2);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          onClick={handleExport}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md font-medium transition-colors"
        >
          Export JSON
        </button>
        <button
          onClick={() => setShowImportSection(!showImportSection)}
          className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md font-medium transition-colors"
        >
          {showImportSection ? 'Cancel Import' : 'Import JSON'}
        </button>
      </div>

      {showImportSection && (
        <div className="space-y-2">
          <textarea
            value={importText}
            onChange={(e) => {
              setImportText(e.target.value);
              setImportError(null);
            }}
            placeholder='Paste your JSON configuration here...\n\nExample:\n{"fields": [...]}'
            className="w-full h-40 px-3 py-2 border border-gray-300 rounded-md font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {importError && (
            <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded">{importError}</p>
          )}
          <button
            onClick={handleImport}
            disabled={!importText.trim()}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-md font-medium transition-colors"
          >
            Apply Import
          </button>
        </div>
      )}

      {showExportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="text-lg font-semibold text-gray-900">Export Configuration</h2>
              <button
                onClick={handleCloseModal}
                className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
              >
                ×
              </button>
            </div>
            <div className="p-6 overflow-auto flex-1">
              <textarea
                readOnly
                value={exportJson}
                className="w-full h-80 px-3 py-2 border border-gray-300 rounded-md font-mono text-sm bg-gray-50"
              />
            </div>
            <div className="px-6 py-4 border-t flex justify-end gap-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(exportJson);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition-colors"
              >
                Copy to Clipboard
              </button>
              <button
                onClick={handleCloseModal}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-md font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

function isValidFormConfig(obj: unknown): obj is { fields: FormField[] } {
  if (typeof obj !== 'object' || obj === null) return false;
  if (!('fields' in obj)) return false;
  if (!Array.isArray((obj as { fields: unknown }).fields)) return false;
  return (obj as { fields: unknown[] }).fields.every(isValidField);
}

function isValidField(field: unknown): field is FormField {
  if (typeof field !== 'object' || field === null) return false;
  const f = field as Record<string, unknown>;
  if (typeof f.id !== 'string') return false;
  if (typeof f.label !== 'string') return false;
  if (typeof f.required !== 'boolean') return false;
  if (!['text', 'number', 'group'].includes(f.type as string)) return false;

  if (f.type === 'number') {
    if (f.min !== undefined && typeof f.min !== 'number') return false;
    if (f.max !== undefined && typeof f.max !== 'number') return false;
  }

  if (f.type === 'group') {
    if (!Array.isArray(f.children)) return false;
    return (f.children as unknown[]).every(isValidField);
  }

  return true;
}
