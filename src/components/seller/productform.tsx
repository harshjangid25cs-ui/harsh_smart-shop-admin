import { useState } from 'react';
import { ProductFormData, AttributeField } from '../../types/product';
import CategorySelector from './CategorySelector';
import DynamicAttributeForm from './DynamicAttributeForm';
import ImageUploader from './ImageUploader';
import VariantManager from './VariantManager';
import { supabase } from '../../lib/supabase';

interface ProductFormProps {
    initialData?: Partial<ProductFormData>;
    onSubmit: (data: ProductFormData) => void;
    onSaveDraft?: (data: ProductFormData) => void;
}

export default function ProductForm({ initialData, onSubmit, onSaveDraft }: ProductFormProps) {
    const [formData, setFormData] = useState<ProductFormData>({
        name: initialData?.name || '',
        description: initialData?.description || '',
        price: initialData?.price || 0,
        stock: initialData?.stock || 0,
        product_type: initialData?.product_type || 'simple',
        brand: initialData?.brand || '',
        category_id: initialData?.category_id || null,
        seo_title: initialData?.seo_title || '',
        seo_description: initialData?.seo_description || '',
        slug: initialData?.slug || '',
        sku: initialData?.sku || '',
        low_stock_threshold: initialData?.low_stock_threshold || 5,
        track_inventory: initialData?.track_inventory ?? true,
        status: initialData?.status || 'draft',
        is_featured: initialData?.is_featured || false,
        variants: initialData?.variants || [],
        gallery: initialData?.gallery || [],
        attributes: initialData?.attributes || {},
        ...initialData,
    });

    const [attributeSchema, setAttributeSchema] = useState<AttributeField[]>([]);
    const [activeTab, setActiveTab] = useState('basic');

    const handleCategorySelect = (categoryId: string, schema: AttributeField[], categoryName: string) => {
        setFormData({ ...formData, category_id: categoryId });
        setAttributeSchema(schema);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            // 1. Save main product first
            const productData = {
                name: formData.name,
                description: formData.description,
                price: formData.product_type === 'simple' ? formData.price : null,
                stock: formData.product_type === 'simple' ? formData.stock : null,
                product_type: formData.product_type,
                brand: formData.brand,
                category_id: formData.category_id,
                sku: formData.sku,
                status: formData.status,
                is_featured: formData.is_featured,
                seo_title: formData.seo_title,
                seo_description: formData.seo_description,
                slug: formData.slug || formData.name.toLowerCase().replace(/\s+/g, '-'),
                low_stock_threshold: formData.low_stock_threshold,
                track_inventory: formData.track_inventory,
            };

            const { data: product, error: productError } = await supabase
                .from('products')
                .insert(productData)
                .select()
                .single();

            if (productError) throw productError;

            // 2. Save variants if variable product
            if (formData.product_type === 'variable' && formData.variants.length > 0) {
                const variantsToSave = formData.variants.map((v, index) => ({
                    product_id: product.id,
                    variant_sku: v.variant_sku || `${product.id}-${index}`,
                    variant_name: v.variant_name,
                    option_values: v.option_values,
                    price: v.price,
                    compare_at_price: v.compare_at_price,
                    stock_quantity: v.stock_quantity,
                    is_active: v.is_active,
                }));

                const { error: variantsError } = await supabase
                    .from('product_variants')
                    .insert(variantsToSave);

                if (variantsError) throw variantsError;
            }

            // 3. Save images
            if (formData.gallery.length > 0) {
                const imagesToSave = formData.gallery.map((img, index) => ({
                    product_id: product.id,
                    image_url: img.image_url,
                    is_primary: img.is_primary,
                    sort_order: index,
                }));

                await supabase.from('product_images').insert(imagesToSave);
            }

            // Success - redirect or show message
            alert('Product saved successfully!');
            onSubmit(formData); // Call parent's onSubmit if needed

        } catch (error: any) {
            console.error('Save error:', error);
            alert('Error saving product: ' + error.message);
        }
    };

    const tabs = [
        { id: 'basic', label: 'Basic Info' },
        { id: 'media', label: 'Images' },
        { id: 'pricing', label: 'Pricing' },
        { id: 'variants', label: 'Variants' },
        { id: 'attributes', label: 'Specifications' },
        { id: 'seo', label: 'SEO' },
    ];
    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Tab Navigation */}
            <div className="border-b border-gray-200">
                <nav className="flex gap-6 overflow-x-auto">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`pb-3 text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${activeTab === tab.id
                                    ? 'border-black text-black'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Tab Content */}
            <div className="min-h-[400px]">
                {activeTab === 'basic' && (
                    <div className="space-y-6 max-w-2xl">
                        {/* Product Type Selector */}
                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                                Product Type
                            </label>
                            <div className="flex gap-4 p-3 bg-gray-50 rounded-xl border border-gray-200">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="product_type"
                                        checked={formData.product_type === 'simple'}
                                        onChange={() => setFormData({ ...formData, product_type: 'simple' })}
                                        className="w-4 h-4 text-black focus:ring-black"
                                    />
                                    <span className="text-sm font-medium">Simple Product</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="product_type"
                                        checked={formData.product_type === 'variable'}
                                        onChange={() => setFormData({ ...formData, product_type: 'variable' })}
                                        className="w-4 h-4 text-black focus:ring-black"
                                    />
                                    <span className="text-sm font-medium">Variable Product (Sizes/Colors)</span>
                                </label>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                                Product Name *
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-black outline-none"
                                placeholder="e.g. Premium Cotton T-Shirt"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                                Description
                            </label>
                            <textarea
                                rows={4}
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-black outline-none resize-none"
                                placeholder="Describe your product..."
                            />
                        </div>

                        <CategorySelector
                            selectedCategoryId={formData.category_id}
                            onSelect={handleCategorySelect}
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                                    Brand
                                </label>
                                <input
                                    type="text"
                                    value={formData.brand}
                                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-black outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                                    SKU
                                </label>
                                <input
                                    type="text"
                                    value={formData.sku}
                                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-black outline-none"
                                    placeholder="PRD-001"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'media' && (
                    <div className="max-w-2xl">
                        <ImageUploader
                            images={formData.gallery || []}
                            onChange={(gallery) => setFormData({ ...formData, gallery })}
                        />
                    </div>
                )}

                {activeTab === 'pricing' && (
                    <div className="space-y-6 max-w-md">
                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                                Price (₹) *
                            </label>
                            <input
                                type="number"
                                required
                                min="0"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-black outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                                Stock Quantity *
                            </label>
                            <input
                                type="number"
                                required
                                min="0"
                                value={formData.stock}
                                onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-black outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                                Low Stock Alert Threshold
                            </label>
                            <input
                                type="number"
                                min="0"
                                value={formData.low_stock_threshold}
                                onChange={(e) => setFormData({ ...formData, low_stock_threshold: parseInt(e.target.value) || 0 })}
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-black outline-none"
                            />
                        </div>
                    </div>
                )}

                {activeTab === 'variants' && (
                    <div className="max-w-4xl">
                        {formData.product_type !== 'variable' ? (
                            <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-xl">
                                <p>Switch to "Variable Product" in Basic Info tab to add variants</p>
                            </div>
                        ) : (
                            <VariantManager
                                basePrice={formData.price}
                                variants={formData.variants || []}
                                onChange={(variants) => setFormData({ ...formData, variants })}
                            />
                        )}
                    </div>
                )}

                {activeTab === 'attributes' && (
                    <div className="max-w-2xl">
                        {!formData.category_id ? (
                            <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-xl">
                                Please select a category first to see specific attributes
                            </div>
                        ) : (
                            <DynamicAttributeForm
                                schema={attributeSchema}
                                values={formData.attributes || {}}
                                onChange={(attributes) => setFormData({ ...formData, attributes })}
                            />
                        )}
                    </div>
                )}

                {activeTab === 'seo' && (
                    <div className="space-y-6 max-w-2xl">
                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                                SEO Title
                            </label>
                            <input
                                type="text"
                                value={formData.seo_title}
                                onChange={(e) => setFormData({ ...formData, seo_title: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-black outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                                SEO Description
                            </label>
                            <textarea
                                rows={3}
                                value={formData.seo_description}
                                onChange={(e) => setFormData({ ...formData, seo_description: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-black outline-none resize-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                                URL Slug
                            </label>
                            <input
                                type="text"
                                value={formData.slug}
                                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-black outline-none"
                                placeholder="premium-cotton-t-shirt"
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-6 border-t border-gray-200">
                <button
                    type="button"
                    onClick={() => onSaveDraft?.(formData)}
                    className="px-6 py-3 rounded-xl border border-gray-200 font-bold text-gray-700 hover:bg-gray-50"
                >
                    Save Draft
                </button>
                <button
                    type="submit"
                    className="flex-1 px-6 py-3 rounded-xl bg-black text-white font-bold hover:bg-gray-800"
                >
                    Publish Product
                </button>
            </div>
        </form>
    );
}