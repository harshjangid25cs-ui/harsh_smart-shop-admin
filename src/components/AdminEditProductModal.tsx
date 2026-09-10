import { useState, useEffect } from 'react';
import { X, Image as ImageIcon, Check, Loader2, Save, Trash2, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';

export interface ProductItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  compare_price?: number;
  compare_at_price?: number;
  stock?: number;
  stock_quantity?: number;
  category?: string;
  brand?: string;
  images?: string[];
  image_url?: string;
  is_active?: boolean;
  featured?: boolean;
  status?: string;
  sku?: string;
}

interface AdminEditProductModalProps {
  product: ProductItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveSuccess: () => void;
}

export default function AdminEditProductModal({
  product,
  isOpen,
  onClose,
  onSaveSuccess
}: AdminEditProductModalProps) {
  if (!isOpen || !product) return null;

  const [name, setName] = useState(product.name || '');
  const [description, setDescription] = useState(product.description || '');
  const [price, setPrice] = useState<number>(product.price || 0);
  const [comparePrice, setComparePrice] = useState<number>(product.compare_price || product.compare_at_price || 0);
  const [stock, setStock] = useState<number>(product.stock ?? product.stock_quantity ?? 0);
  const [category, setCategory] = useState(product.category || 'General');
  const [brand, setBrand] = useState(product.brand || '');
  const [isActive, setIsActive] = useState<boolean>(
    product.is_active !== undefined ? product.is_active : product.status !== 'archived'
  );
  
  const [images, setImages] = useState<string[]>(
    product.images && product.images.length > 0 
      ? product.images 
      : product.image_url 
      ? [product.image_url] 
      : ['']
  );
  
  const [newImageUrl, setNewImageUrl] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (product) {
      setName(product.name || '');
      setDescription(product.description || '');
      setPrice(product.price || 0);
      setComparePrice(product.compare_price || product.compare_at_price || 0);
      setStock(product.stock ?? product.stock_quantity ?? 0);
      setCategory(product.category || 'General');
      setBrand(product.brand || '');
      setIsActive(product.is_active !== undefined ? product.is_active : product.status !== 'archived');
      setImages(
        product.images && product.images.length > 0 
          ? product.images 
          : product.image_url 
          ? [product.image_url] 
          : ['']
      );
    }
  }, [product]);

  const handleAddImage = () => {
    if (newImageUrl.trim()) {
      setImages([...images.filter(i => i.trim() !== ''), newImageUrl.trim()]);
      setNewImageUrl('');
    }
  };

  const handleRemoveImage = (index: number) => {
    const updated = images.filter((_, i) => i !== index);
    setImages(updated.length > 0 ? updated : ['']);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Product name is required');
      return;
    }

    setSaving(true);

    const validImages = images.filter(img => img.trim() !== '');

    const updates: Record<string, any> = {
      name: name.trim(),
      description: description.trim(),
      price: price,
      compare_price: comparePrice > 0 ? comparePrice : null,
      compare_at_price: comparePrice > 0 ? comparePrice : null,
      stock: stock,
      stock_quantity: stock,
      category: category,
      is_active: isActive,
      status: isActive ? (stock > 0 ? 'active' : 'out_of_stock') : 'archived',
      images: validImages,
      updated_at: new Date().toISOString()
    };

    if (brand) {
      updates.brand = brand;
    }

    const { error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', product.id);

    setSaving(false);

    if (error) {
      alert('Failed to update product: ' + error.message);
    } else {
      onSaveSuccess();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-3xl bg-white shadow-2xl border border-gray-100 overflow-hidden my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/70 px-6 py-5">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-gray-900">
              Edit Product
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              ID: <span className="font-mono">{product.id}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 text-gray-500 hover:text-gray-900 hover:bg-white rounded-xl transition-all border border-transparent hover:border-gray-200"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          
          {/* Product Name */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
              Product Title *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Wireless Noise-Cancelling Headphones"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-900 outline-none focus:ring-2 focus:ring-black/10 transition-all"
            />
          </div>

          {/* Category & Brand */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Electronics, Footwear"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-900 outline-none focus:ring-2 focus:ring-black/10 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                Brand Name (Optional)
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Sony, Nike"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-900 outline-none focus:ring-2 focus:ring-black/10 transition-all"
              />
            </div>
          </div>

          {/* Pricing & Stock */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                Selling Price (₹) *
              </label>
              <input
                type="number"
                min="0"
                step="1"
                required
                value={price}
                onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-900 outline-none focus:ring-2 focus:ring-black/10 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                Compare Price (₹)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={comparePrice}
                onChange={(e) => setComparePrice(parseFloat(e.target.value) || 0)}
                placeholder="MSRP / Original"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-900 outline-none focus:ring-2 focus:ring-black/10 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                Stock Quantity *
              </label>
              <input
                type="number"
                min="0"
                step="1"
                required
                value={stock}
                onChange={(e) => setStock(parseInt(e.target.value) || 0)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-900 outline-none focus:ring-2 focus:ring-black/10 transition-all"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe key features, specs, and materials..."
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-black/10 transition-all"
            />
          </div>

          {/* Images Section */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2 flex items-center gap-1.5">
              <ImageIcon size={14} /> Product Images
            </label>
            
            <div className="space-y-3">
              {images.filter(img => img.trim() !== '').map((url, idx) => (
                <div key={idx} className="flex items-center gap-3 p-2 bg-gray-50 rounded-xl border border-gray-100">
                  <img src={url} alt="" className="h-12 w-12 rounded-lg object-cover bg-white border border-gray-200" />
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => {
                      const copy = [...images];
                      copy[idx] = e.target.value;
                      setImages(copy);
                    }}
                    className="flex-1 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-mono text-gray-700 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}

              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="Paste image URL (e.g. https://...)"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  className="flex-1 px-4 py-2 rounded-xl border border-gray-200 text-xs text-gray-900 outline-none focus:ring-2 focus:ring-black/10"
                />
                <button
                  type="button"
                  onClick={handleAddImage}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-xs font-bold flex items-center gap-1 transition-all"
                >
                  <Plus size={14} /> Add Image
                </button>
              </div>
            </div>
          </div>

          {/* Active Status Toggle */}
          <div className="bg-gray-50/80 rounded-2xl p-4 border border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-gray-900">Product Storefront Visibility</p>
              <p className="text-xs text-gray-500">
                {isActive ? 'Visible to customers on the storefront' : 'Hidden from storefront (out-of-stock or inactive)'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsActive(!isActive)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isActive ? 'bg-black' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isActive ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-black text-white text-sm font-bold hover:bg-gray-800 transition-all flex items-center gap-2 shadow-sm disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
