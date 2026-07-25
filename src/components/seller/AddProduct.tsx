import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Save, Image as ImageIcon, X } from 'lucide-react';

export default function AddProduct() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('id');
  const isEditing = !!editId;

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    compare_price: '',
    stock: '0',
    is_active: true,
    images: [] as string[],
  });

  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);

  useEffect(() => {
    if (isEditing) {
      fetchProduct();
    }
  }, [isEditing]);

  async function fetchProduct() {
    const { data, error } = await supabase.from('products').select('*').eq('id', editId).single();
    if (data && !error) {
      setFormData({
        name: data.name || '',
        description: data.description || '',
        category: data.category || '',
        price: data.price ? (data.price / 100).toString() : '',
        compare_price: data.compare_price ? (data.compare_price / 100).toString() : '',
        stock: (data.stock || 0).toString(),
        is_active: data.is_active ?? true,
        images: data.images || [],
      });
    }
    setFetching(false);
  }

  const uploadProductImage = async (file: File) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
    
    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from('products')
      .upload(fileName, file);
      
    if (error) throw error;
    
    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('products')
      .getPublicUrl(fileName);
      
    return publicUrl;
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingIndex(index);
    try {
      const publicUrl = await uploadProductImage(file);
      setFormData(prev => {
        const newImages = [...prev.images];
        newImages[index] = publicUrl;
        return { ...prev, images: newImages.filter(Boolean) };
      });
    } catch (err: any) {
      console.error(err);
      alert('Failed to upload image: ' + err.message);
    } finally {
      setUploadingIndex(null);
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      name: formData.name,
      description: formData.description,
      category: formData.category,
      price: parseInt(formData.price || '0') * 100, // paise
      compare_price: formData.compare_price ? parseInt(formData.compare_price) * 100 : null,
      stock: parseInt(formData.stock || '0'),
      is_active: formData.is_active,
      images: formData.images,
    };

    console.log("Saving product with payload:", payload);

    try {
      if (isEditing) {
        console.log("Updating existing product...");
        const response = await supabase.from('products').update(payload).eq('id', editId);
        console.log("Update response:", response);
        if (response.error) throw response.error;
      } else {
        console.log("Inserting new product...");
        const response = await supabase.from('products').insert(payload);
        console.log("Insert response:", response);
        if (response.error) throw response.error;
      }
      alert('Product saved successfully!');
      navigate('/admin/products');
    } catch (err: any) {
      console.error('Supabase Error:', err);
      alert('Error saving product: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="p-8 text-center text-gray-500 animate-pulse">Loading product...</div>;

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-in fade-in duration-300">
      <header className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm border border-gray-200 text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">{isEditing ? 'Edit Product' : 'Add New Product'}</h1>
        </div>
      </header>

      <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Main Info */}
        <div className="md:col-span-2 space-y-6">
          <div className="rounded-3xl bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100">
            <h2 className="text-base font-medium text-gray-900 mb-4">Basic Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10 border border-transparent focus:border-gray-200" placeholder="e.g. Premium Cotton T-Shirt" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea rows={5} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10 border border-transparent focus:border-gray-200" placeholder="Product details..." />
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100">
            <h2 className="text-base font-medium text-gray-900 mb-4">Pricing & Inventory</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
                <input required type="number" step="1" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10 border border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Compare at (₹)</label>
                <input type="number" step="1" value={formData.compare_price} onChange={e => setFormData({...formData, compare_price: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10 border border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
                <input required type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10 border border-transparent" />
              </div>
            </div>
          </div>
        </div>

      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100">
          <h2 className="text-base font-medium text-gray-900 mb-4">Visibility</h2>
          <div className="flex items-center gap-3">
             <input type="checkbox" id="is_active" checked={formData.is_active} onChange={e => setFormData({...formData, is_active: e.target.checked})} className="h-5 w-5 rounded-md border-gray-300 text-black focus:ring-black" />
             <label htmlFor="is_active" className="text-sm font-medium text-gray-700">Active (Visible to customers)</label>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100">
          <h2 className="text-base font-medium text-gray-900 mb-4">Images (Max 5)</h2>
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2, 3, 4].map((index) => (
                <div key={index} className="relative aspect-square rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden group">
                  {formData.images[index] ? (
                    <>
                      <img src={formData.images[index]} alt="" className="h-full w-full object-cover" />
                      <button 
                        type="button" 
                        onClick={() => removeImage(index)} 
                        className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={12} />
                      </button>
                    </>
                  ) : (
                    <label className="flex flex-col items-center justify-center h-full w-full cursor-pointer text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                      <ImageIcon size={20} className="mb-1" />
                      <span className="text-[10px] font-medium">Add Photo</span>
                      <input 
                        type="file" 
                        accept="image/jpeg, image/png, image/webp" 
                        className="hidden" 
                        onChange={(e) => handleImageUpload(e, index)}
                      />
                    </label>
                  )}
                  {uploadingIndex === index && (
                    <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                      <span className="text-xs font-medium text-blue-600 animate-pulse">Uploading...</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">Max size: 5MB. Accepted formats: JPG, PNG, WEBP.</p>
          </div>
        </div>
        
        <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-black px-6 py-4 text-sm font-medium text-white transition-transform active:scale-[0.98] hover:bg-gray-800 disabled:opacity-50 shadow-lg shadow-black/10">
          <Save size={18} />
          {loading ? 'Saving...' : 'Save Product'}
        </button>
      </div>

      </form>
    </div>
  );
}
