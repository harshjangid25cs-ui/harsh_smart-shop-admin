import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { X } from 'lucide-react';
import { ProductFormData } from '../../types/product';

interface QuickEditModalProps {
  product: (ProductFormData & { id?: string }) | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

export default function QuickEditModal({ product, isOpen, onClose, onSave }: QuickEditModalProps) {
  const [formData, setFormData] = useState<Partial<ProductFormData>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (product) {
      setFormData({
        price: product.price,
        stock: product.stock,
        status: product.status,
        is_featured: product.is_featured,
      });
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const handleSave = async () => {
    if (!product.id) return;
    setSaving(true);
    
    const { error } = await supabase
      .from('products')
      .update(formData)
      .eq('id', product.id);

    setSaving(false);
    
    if (!error) {
      onSave();
      onClose();
    } else {
      console.error('Quick edit save error:', error);
      alert('Error updating product: ' + error.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">Quick Edit</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
              Price (₹)
            </label>
            <input
              type="number"
              value={formData.price ?? ''}
              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
              className="w-full px-4 py-2 rounded-lg border border-gray-200"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
              Stock
            </label>
            <input
              type="number"
              value={formData.stock ?? ''}
              onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
              className="w-full px-4 py-2 rounded-lg border border-gray-200"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
              Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              className="w-full px-4 py-2 rounded-lg border border-gray-200"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.is_featured ?? false}
              onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300"
            />
            <span className="text-sm font-medium">Featured Product</span>
          </label>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-200 rounded-lg font-bold"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 px-4 py-2 bg-black text-white rounded-lg font-bold disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
