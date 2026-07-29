import { useState, useEffect } from 'react';
import { Plus, Trash2, Copy, Sparkles } from 'lucide-react';
import { ProductVariant } from '../../types/product';

interface VariantOption {
    name: string;
    values: string[];
}

interface VariantManagerProps {
    basePrice: number;
    variants: ProductVariant[];
    onChange: (variants: ProductVariant[]) => void;
}

export default function VariantManager({ basePrice, variants, onChange }: VariantManagerProps) {
    const [options, setOptions] = useState<VariantOption[]>([
        { name: 'Color', values: [] },
        { name: 'Size', values: [] }
    ]);
    const [generatedVariants, setGeneratedVariants] = useState<ProductVariant[]>(variants);

    // Generate all combinations when options change
    useEffect(() => {
        generateVariants();
    }, [options]);

    const generateVariants = () => {
        // Get all option values that have entries
        const activeOptions = options.filter(opt => opt.values.length > 0);

        if (activeOptions.length === 0) {
            setGeneratedVariants([]);
            onChange([]);
            return;
        }

        // Generate cartesian product of all options
        const combinations = cartesianProduct(
            activeOptions.map(opt =>
                opt.values.map(val => ({ [opt.name]: val }))
            )
        );

        // Map to ProductVariant format
        const newVariants: ProductVariant[] = combinations.map((combo, index) => {
            const optionValues: Record<string, string> = {};
            let variantName = '';

            combo.forEach((item: any) => {
                const [key, value] = Object.entries(item)[0];
                optionValues[key] = value as string;
                variantName += `${value} / `;
            });

            variantName = variantName.slice(0, -3); // Remove trailing " / "

            // Check if variant already exists to preserve price/stock
            const existing = generatedVariants.find(v =>
                JSON.stringify(v.option_values) === JSON.stringify(optionValues)
            );

            return existing || {
                id: `temp-${index}`,
                variant_name: variantName,
                option_values: optionValues,
                price: basePrice,
                stock_quantity: 0,
                is_active: true
            };
        });

        setGeneratedVariants(newVariants);
        onChange(newVariants);
    };

    const cartesianProduct = (arrays: any[][]): any[][] => {
        return arrays.reduce((a, b) =>
            a.flatMap(d => b.map(e => [...d, e])),
            [[]]
        );
    };

    const addOption = () => {
        setOptions([...options, { name: `Option ${options.length + 1}`, values: [] }]);
    };

    const removeOption = (index: number) => {
        setOptions(options.filter((_, i) => i !== index));
    };

    const updateOptionName = (index: number, name: string) => {
        const newOptions = [...options];
        newOptions[index].name = name;
        setOptions(newOptions);
    };

    const updateOptionValues = (index: number, valuesText: string) => {
        const newOptions = [...options];
        newOptions[index].values = valuesText
            .split(',')
            .map(v => v.trim())
            .filter(v => v.length > 0);
        setOptions(newOptions);
    };

    const updateVariantField = (index: number, field: keyof ProductVariant, value: any) => {
        const newVariants = [...generatedVariants];
        newVariants[index] = { ...newVariants[index], [field]: value };
        setGeneratedVariants(newVariants);
        onChange(newVariants);
    };

    const applyToAll = (field: 'price' | 'stock_quantity', value: number) => {
        const newVariants = generatedVariants.map(v => ({ ...v, [field]: value }));
        setGeneratedVariants(newVariants);
        onChange(newVariants);
    };

    return (
        <div className="space-y-6">
            {/* Options Configuration */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="font-bold text-gray-900">Variant Options</h3>
                    <button
                        type="button"
                        onClick={addOption}
                        className="text-sm font-bold text-blue-600 flex items-center gap-1 hover:underline"
                    >
                        <Plus className="w-4 h-4" /> Add Option
                    </button>
                </div>

                {options.map((option, index) => (
                    <div key={index} className="bg-white rounded-lg p-4 border border-gray-200">
                        <div className="flex gap-4 items-start">
                            <div className="flex-1">
                                <label className="block text-xs font-bold text-gray-600 mb-1">
                                    Option Name (e.g., Color, Size)
                                </label>
                                <input
                                    type="text"
                                    value={option.name}
                                    onChange={(e) => updateOptionName(index, e.target.value)}
                                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm font-semibold"
                                    placeholder="e.g. Color"
                                />
                            </div>
                            <div className="flex-[2]">
                                <label className="block text-xs font-bold text-gray-600 mb-1">
                                    Values (comma separated)
                                </label>
                                <input
                                    type="text"
                                    value={option.values.join(', ')}
                                    onChange={(e) => updateOptionValues(index, e.target.value)}
                                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                                    placeholder="Red, Blue, Green"
                                />
                            </div>
                            {options.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeOption(index)}
                                    className="mt-6 p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Quick Actions */}
            {generatedVariants.length > 0 && (
                <div className="flex gap-4 items-center bg-blue-50 p-3 rounded-lg">
                    <span className="text-sm font-bold text-blue-900">Bulk Edit:</span>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                const price = prompt('Set price for all variants:', String(basePrice));
                                if (price) applyToAll('price', parseFloat(price));
                            }}
                            className="px-3 py-1.5 bg-white text-xs font-bold rounded border border-blue-200 hover:bg-blue-50"
                        >
                            Set All Prices
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                const stock = prompt('Set stock for all variants:', '0');
                                if (stock) applyToAll('stock_quantity', parseInt(stock));
                            }}
                            className="px-3 py-1.5 bg-white text-xs font-bold rounded border border-blue-200 hover:bg-blue-50"
                        >
                            Set All Stock
                        </button>
                    </div>
                    <span className="text-xs text-blue-700 ml-auto">
                        {generatedVariants.length} variants generated
                    </span>
                </div>
            )}

            {/* Variants Table */}
            {generatedVariants.length > 0 && (
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="text-left px-4 py-3 font-bold text-gray-700">Variant</th>
                                <th className="text-left px-4 py-3 font-bold text-gray-700">SKU</th>
                                <th className="text-left px-4 py-3 font-bold text-gray-700">Price</th>
                                <th className="text-left px-4 py-3 font-bold text-gray-700">Stock</th>
                                <th className="text-left px-4 py-3 font-bold text-gray-700">Active</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {generatedVariants.map((variant, index) => (
                                <tr key={index} className="hover:bg-gray-50">
                                    <td className="px-4 py-3">
                                        <div className="font-medium text-gray-900">{variant.variant_name}</div>
                                        <div className="text-xs text-gray-500">
                                            {Object.entries(variant.option_values).map(([k, v]) => (
                                                <span key={k} className="mr-2">{k}: {v}</span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <input
                                            type="text"
                                            value={variant.variant_sku || ''}
                                            onChange={(e) => updateVariantField(index, 'variant_sku', e.target.value)}
                                            className="w-24 px-2 py-1 text-sm border border-gray-200 rounded"
                                            placeholder="SKU"
                                        />
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-1">
                                            <span className="text-gray-500">₹</span>
                                            <input
                                                type="number"
                                                value={variant.price}
                                                onChange={(e) => updateVariantField(index, 'price', parseFloat(e.target.value) || 0)}
                                                className="w-20 px-2 py-1 text-sm border border-gray-200 rounded"
                                            />
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <input
                                            type="number"
                                            value={variant.stock_quantity}
                                            onChange={(e) => updateVariantField(index, 'stock_quantity', parseInt(e.target.value) || 0)}
                                            className="w-16 px-2 py-1 text-sm border border-gray-200 rounded"
                                        />
                                    </td>
                                    <td className="px-4 py-3">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={variant.is_active}
                                                onChange={(e) => updateVariantField(index, 'is_active', e.target.checked)}
                                                className="w-4 h-4 rounded border-gray-300"
                                            />
                                            <span className="text-xs text-gray-600">Active</span>
                                        </label>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {generatedVariants.length === 0 && (
                <div className="text-center py-12 bg-gray-50 rounded-xl text-gray-500">
                    <Sparkles className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                    <p className="text-sm">Add option values (like Red, Blue for Color) to generate variants</p>
                </div>
            )}
        </div>
    );
}