import { useCallback } from 'react';
import { FormProvider } from './context/FormContext';
import { useFormContext } from './context/useFormContext';
import { FieldEditor } from './components/editors';
import { FormPreview } from './components/FormPreview';
import { ExportImport } from './components/ExportImport';
import type { FieldType } from './types/form';

function FormBuilder() {
  const { fields, addField } = useFormContext();

  const handleAddField = useCallback(
    (type: FieldType) => {
      addField(type);
    },
    [addField]
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Configurable Form Builder</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Panel: Form Editor */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Form Structure</h2>

            {/* Add Field Buttons */}
            <div className="flex flex-wrap gap-2 mb-6">
              <button
                onClick={() => handleAddField('text')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition-colors"
              >
                + Text Field
              </button>
              <button
                onClick={() => handleAddField('number')}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium transition-colors"
              >
                + Number Field
              </button>
              <button
                onClick={() => handleAddField('group')}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-md font-medium transition-colors"
              >
                + Group
              </button>
            </div>

            {/* Field List */}
            {fields.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
                <svg
                  className="w-12 h-12 mb-3 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
                <p className="text-lg font-medium">No fields yet</p>
                <p className="text-sm">Add your first field to get started!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {fields.map((field, index) => (
                  <FieldEditor
                    key={field.id}
                    field={field}
                    index={index}
                    total={fields.length}
                  />
                ))}
              </div>
            )}

            {/* Export/Import Section */}
            <div className="mt-6 pt-6 border-t">
              <h3 className="text-md font-semibold text-gray-900 mb-3">Export / Import</h3>
              <ExportImport />
            </div>
          </div>

          {/* Right Panel: Live Preview */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Live Preview</h2>
            <div className="border border-gray-200 rounded-lg p-4 min-h-75">
              <FormPreview />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <FormProvider>
      <FormBuilder />
    </FormProvider>
  );
}

export default App;
