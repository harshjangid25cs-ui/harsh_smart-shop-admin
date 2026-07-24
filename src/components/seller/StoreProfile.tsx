import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Save, Store as StoreIcon } from 'lucide-react';

export default function StoreProfile() {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [formData, setFormData] = useState({
    store_name: '',
    store_slug: '',
    description: '',
    category: '',
    phone: '',
    address: '',
    city: '',
    logo_url: '',
    banner_url: '',
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    // In real app: fetch where user_id = auth.uid()
    const { data: user } = await supabase.auth.getUser();
    const userId = user?.user?.id || 'mock-id';
    
    // For demo, we just get the first seller or mock
    const { data } = await supabase.from('sellers').select('*').limit(1).single();
    
    if (data) {
      setFormData({
        store_name: data.store_name || '',
        store_slug: data.store_slug || '',
        description: data.description || '',
        category: data.category || '',
        phone: data.phone || '',
        address: data.address || '',
        city: data.city || '',
        logo_url: data.logo_url || '',
        banner_url: data.banner_url || '',
      });
    }
    setFetching(false);
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Real app: update where user_id = auth.uid()
    // We just update the first row for demo
    const { data: seller } = await supabase.from('sellers').select('id').limit(1).single();
    if (seller) {
      await supabase.from('sellers').update(formData).eq('id', seller.id);
      alert('Profile updated successfully!');
    }
    setLoading(false);
  };

  if (fetching) return <div className="p-8 text-center text-gray-500">Loading profile...</div>;

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-in fade-in duration-300">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900">Store Profile</h1>
        <p className="mt-2 text-sm text-gray-500">Customize how your store appears to customers.</p>
      </header>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100">
          <h2 className="text-base font-medium text-gray-900 mb-6">Branding</h2>
          
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="shrink-0">
                <label className="block text-sm font-medium text-gray-700 mb-2">Logo</label>
                <div className="h-24 w-24 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                  {formData.logo_url ? (
                    <img src={formData.logo_url} alt="Logo" className="h-full w-full object-cover" />
                  ) : (
                    <StoreIcon size={32} className="text-gray-400" />
                  )}
                </div>
              </div>
              <div className="flex-1 w-full space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Logo URL</label>
                  <input type="text" value={formData.logo_url} onChange={e => setFormData({...formData, logo_url: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10" placeholder="https://..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Banner Image URL</label>
                  <input type="text" value={formData.banner_url} onChange={e => setFormData({...formData, banner_url: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10" placeholder="https://..." />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100">
          <h2 className="text-base font-medium text-gray-900 mb-6">Store Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Store Name</label>
              <input required type="text" value={formData.store_name} onChange={e => setFormData({...formData, store_name: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Store Slug (URL)</label>
              <div className="flex items-center">
                <span className="bg-gray-100 text-gray-500 text-sm px-3 py-2.5 rounded-l-xl border-r border-gray-200">shop.com/</span>
                <input required type="text" value={formData.store_slug} onChange={e => setFormData({...formData, store_slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')})} className="w-full rounded-r-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10" />
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">About the Store</label>
              <textarea rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <input type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input type="text" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input type="text" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10" />
            </div>
          </div>
        </div>
        
        <div className="flex justify-end">
          <button type="submit" disabled={loading} className="flex items-center gap-2 rounded-full bg-black px-6 py-3 text-sm font-medium text-white transition-transform active:scale-95 hover:bg-gray-800 disabled:opacity-50 shadow-lg shadow-black/10">
            <Save size={18} />
            {loading ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
