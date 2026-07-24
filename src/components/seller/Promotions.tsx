import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Promotion } from '../../types/seller';
import { Plus, Ticket, Search, Trash, Copy } from 'lucide-react';
import { format } from 'date-fns';

export default function Promotions() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    fetchPromotions();
  }, []);

  async function fetchPromotions() {
    setLoading(true);
    const { data, error } = await supabase
      .from('seller_promotions')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data && !error) {
      setPromotions(data as Promotion[]);
    }
    setLoading(false);
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this promotion?')) {
      setPromotions(prev => prev.filter(p => p.id !== id));
      await supabase.from('seller_promotions').delete().eq('id', id);
    }
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    alert('Code copied to clipboard!');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-in fade-in duration-300">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900">Promotions</h1>
          <p className="mt-2 text-sm text-gray-500">Create discount codes for your products.</p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-2 rounded-full bg-black px-5 py-2.5 text-sm font-medium text-white transition-transform active:scale-95 hover:bg-gray-800"
        >
          <Plus size={18} />
          Create Code
        </button>
      </header>

      {showAdd && (
        <AddPromotionForm onAdded={() => { setShowAdd(false); fetchPromotions(); }} onCancel={() => setShowAdd(false)} />
      )}

      <div className="rounded-3xl bg-white shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="border-b border-gray-100 bg-gray-50/50 text-xs font-medium uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-6 py-4">Code</th>
                <th className="px-6 py-4">Discount</th>
                <th className="px-6 py-4">Active Dates</th>
                <th className="px-6 py-4">Usage</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    Loading promotions...
                  </td>
                </tr>
              ) : promotions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <Ticket size={40} className="mb-3 opacity-20" />
                      <p>No active promotions.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                promotions.map((promo) => (
                  <tr key={promo.id} className="hover:bg-gray-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 font-mono font-bold text-gray-900">
                        {promo.code}
                        <button onClick={() => handleCopy(promo.code)} className="text-gray-400 hover:text-gray-900"><Copy size={14} /></button>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-green-600">
                      {promo.discount_type === 'percentage' ? `${promo.discount_value}% OFF` : `₹${promo.discount_value} OFF`}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                      {format(new Date(promo.start_date), 'MMM d, yy')} - {format(new Date(promo.end_date), 'MMM d, yy')}
                    </td>
                    <td className="px-6 py-4">
                      {promo.used_count} {promo.usage_limit ? `/ ${promo.usage_limit}` : 'uses'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize
                        ${promo.status === 'active' ? 'bg-green-100 text-green-800' : 
                          promo.status === 'expired' ? 'bg-gray-100 text-gray-800' : 'bg-red-100 text-red-800'}`}>
                        {promo.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDelete(promo.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 transition-colors" title="Delete"
                      >
                        <Trash size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AddPromotionForm({ onAdded, onCancel }: any) {
  const [formData, setFormData] = useState({
    code: '',
    discount_type: 'percentage',
    discount_value: '',
    start_date: '',
    end_date: '',
    usage_limit: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: user } = await supabase.auth.getUser();
    const { data: seller } = await supabase.from('sellers').select('id').eq('user_id', user?.user?.id || 'mock-id').single();

    const payload = {
      seller_id: seller?.id || '00000000-0000-0000-0000-000000000000',
      code: formData.code.toUpperCase(),
      discount_type: formData.discount_type,
      discount_value: parseFloat(formData.discount_value),
      start_date: formData.start_date ? new Date(formData.start_date).toISOString() : new Date().toISOString(),
      end_date: formData.end_date ? new Date(formData.end_date).toISOString() : new Date(Date.now() + 30*24*60*60*1000).toISOString(),
      usage_limit: formData.usage_limit ? parseInt(formData.usage_limit) : null,
      status: 'active'
    };

    const { error } = await supabase.from('seller_promotions').insert(payload);
    
    setLoading(false);
    if (!error) {
      onAdded();
    } else {
      alert("Error creating promotion");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100">
      <h2 className="text-lg font-medium text-gray-900 mb-4">New Discount Code</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
          <input required type="text" placeholder="SUMMER25" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} className="w-full uppercase rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Discount Type</label>
          <select value={formData.discount_type} onChange={e => setFormData({...formData, discount_type: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10">
            <option value="percentage">Percentage (%)</option>
            <option value="flat">Flat Amount (₹)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Value</label>
          <input required type="number" step="0.01" value={formData.discount_value} onChange={e => setFormData({...formData, discount_value: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
          <input required type="date" value={formData.start_date} onChange={e => setFormData({...formData, start_date: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
          <input required type="date" value={formData.end_date} onChange={e => setFormData({...formData, end_date: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Usage Limit (optional)</label>
          <input type="number" value={formData.usage_limit} onChange={e => setFormData({...formData, usage_limit: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10" />
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={onCancel} className="px-5 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900">Cancel</button>
        <button type="submit" disabled={loading} className="rounded-full bg-black px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50">
          Save Promotion
        </button>
      </div>
    </form>
  );
}
