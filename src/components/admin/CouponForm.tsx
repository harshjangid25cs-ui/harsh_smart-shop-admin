import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Percent, IndianRupee, Tag } from 'lucide-react';

interface CouponFormData {
  code: string;
  description: string;
  discount_type: 'percentage' | 'flat';
  discount_value: number;
  min_order_value: number;
  max_discount_amount: number | null;
  max_uses: number;
  valid_from: string;
  valid_until: string;
  is_active: boolean;
}

export default function CouponForm({ onSuccess }: { onSuccess: () => void }) {
  const [formData, setFormData] = useState<CouponFormData>({
    code: '',
    description: '',
    discount_type: 'percentage',
    discount_value: 10,
    min_order_value: 0,
    max_discount_amount: null,
    max_uses: 100,
    valid_from: new Date().toISOString().split('T')[0],
    valid_until: '',
    is_active: true
  });
  const [loading, setLoading] = useState(false);

  const generateCode = () => {
    const code = 'OFFER' + Math.random().toString(36).substring(2, 6).toUpperCase();
    setFormData({ ...formData, code });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.from('coupons').insert({
      ...formData,
      valid_from: new Date(formData.valid_from).toISOString(),
      valid_until: formData.valid_until ? new Date(formData.valid_until).toISOString() : null
    });

    setLoading(false);
    
    if (!error) {
      alert('Coupon created successfully!');
      onSuccess();
      setFormData({
        code: '',
        description: '',
        discount_type: 'percentage',
        discount_value: 10,
        min_order_value: 0,
        max_discount_amount: null,
        max_uses: 100,
        valid_from: new Date().toISOString().split('T')[0],
        valid_until: '',
        is_active: true
      });
    } else {
      alert('Error: ' + error.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg">Create New Coupon</h3>
        <button
          type="button"
          onClick={generateCode}
          className="text-sm text-blue-600 font-bold hover:underline"
        >
          Auto-generate Code
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
            Coupon Code *
          </label>
          <div className="relative">
            <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              required
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 font-mono font-bold uppercase"
              placeholder="WELCOME10"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
            Description
          </label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2 rounded-lg border border-gray-200"
            placeholder="10% off on first order"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
            Discount Type
          </label>
          <select
            value={formData.discount_type}
            onChange={(e) => setFormData({ ...formData, discount_type: e.target.value as any })}
            className="w-full px-4 py-2 rounded-lg border border-gray-200"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="flat">Flat Amount (₹)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
            Discount Value *
          </label>
          <div className="relative">
            {formData.discount_type === 'percentage' ? (
              <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            ) : (
              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            )}
            <input
              type="number"
              required
              min="1"
              max={formData.discount_type === 'percentage' ? 100 : undefined}
              value={formData.discount_value}
              onChange={(e) => setFormData({ ...formData, discount_value: parseFloat(e.target.value) })}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
            Min Order Value (₹)
          </label>
          <input
            type="number"
            min="0"
            value={formData.min_order_value}
            onChange={(e) => setFormData({ ...formData, min_order_value: parseFloat(e.target.value) })}
            className="w-full px-4 py-2 rounded-lg border border-gray-200"
          />
        </div>
      </div>

      {formData.discount_type === 'percentage' && (
        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
            Max Discount Cap (₹) - Optional
          </label>
          <input
            type="number"
            min="0"
            value={formData.max_discount_amount || ''}
            onChange={(e) => setFormData({ ...formData, max_discount_amount: parseFloat(e.target.value) || null })}
            className="w-full px-4 py-2 rounded-lg border border-gray-200"
            placeholder="No limit"
          />
          <p className="text-xs text-gray-500 mt-1">Leave empty for no maximum cap</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
            Max Uses
          </label>
          <input
            type="number"
            min="1"
            value={formData.max_uses}
            onChange={(e) => setFormData({ ...formData, max_uses: parseInt(e.target.value) })}
            className="w-full px-4 py-2 rounded-lg border border-gray-200"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
            Valid From
          </label>
          <input
            type="date"
            value={formData.valid_from}
            onChange={(e) => setFormData({ ...formData, valid_from: e.target.value })}
            className="w-full px-4 py-2 rounded-lg border border-gray-200"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
            Valid Until (Optional)
          </label>
          <input
            type="date"
            value={formData.valid_until}
            onChange={(e) => setFormData({ ...formData, valid_until: e.target.value })}
            className="w-full px-4 py-2 rounded-lg border border-gray-200"
          />
        </div>
      </div>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={formData.is_active}
          onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
        />
        <span className="text-sm font-medium">Active (visible to customers)</span>
      </label>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-black text-white rounded-xl font-bold disabled:opacity-50"
      >
        {loading ? 'Creating...' : 'Create Coupon'}
      </button>
    </form>
  );
}
