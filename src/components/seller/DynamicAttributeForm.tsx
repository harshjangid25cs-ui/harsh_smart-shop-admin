import { AttributeField } from '../../types/product';

interface Props {
  schema: AttributeField[];
  values: Record<string, any>;
  onChange: (values: Record<string, any>) => void;
}

export default function DynamicAttributeForm({ schema, values, onChange }: Props) {
  if (!schema || schema.length === 0) return null;

  const handleChange = (name: string, value: any) => {
    onChange({ ...values, [name]: value });
  };

  return (
      <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
      <h3 className="text-sm font-bold text-gray-900 mb-3">Category Specifications</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {schema.map((field) => (
          <div key={field.name}>
            <label className="block text-xs font-bold text-gray-600 mb-1">
              {field.label}
              {field.unit && <span className="text-gray-400 font-normal ml-1">({field.unit})</span>}
            </label>
            
            {field.type === 'select' ? (
              <select
                value={values[field.name] || ''}
                onChange={(e) => handleChange(field.name, e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-black outline-none"
              >
                <option value="">Select {field.label}</option>
                {field.options?.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            ) : field.type === 'textarea' ? (
              <textarea
                value={values[field.name] || ''}
                onChange={(e) => handleChange(field.name, e.target.value)}
                rows={3}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-black outline-none resize-none"
              />
            ) : (
              <input
                type={field.type === 'number' ? 'number' : 'text'}
                value={values[field.name] || ''}
                onChange={(e) => handleChange(field.name, e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-black outline-none"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}