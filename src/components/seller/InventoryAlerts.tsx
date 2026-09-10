import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { SellerProduct } from '../../types/seller';
import { AlertTriangle, PackageSearch } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function InventoryAlerts() {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAlerts();
  }, []);

  async function fetchAlerts() {
    setLoading(true);
    // In a real app, query where stock_quantity <= low_stock_threshold
    // Supabase can't do direct column comparison natively in simple select easily without RPC, 
    // so we'll fetch all and filter in memory, or we can use a view.
    // For now we'll fetch active/draft products and filter.
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true);
      
    if (data && !error) {
      const alerts = data.filter((p: any) => (p.stock || 0) <= 5);
      setProducts(alerts as any[]);
    }
    setLoading(false);
  }

  const handleUpdateStock = async (id: string, current: number) => {
    const newStock = prompt('Enter new stock quantity:', current.toString());
    if (newStock !== null) {
      const qty = parseInt(newStock);
      if (!isNaN(qty)) {
        setProducts(prev => prev.map((p: any) => p.id === id ? { ...p, stock: qty } : p));
        await supabase.from('products').update({ stock: qty }).eq('id', id);
        // Refresh to remove from list if it's no longer low stock
        fetchAlerts();
      }
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-in fade-in duration-300">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900">Inventory Alerts</h1>
        <p className="mt-2 text-sm text-gray-500">Products that are low on stock or out of stock.</p>
      </header>

      <div className="rounded-3xl bg-white shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="border-b border-gray-100 bg-gray-50/50 text-xs font-medium uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Stock Level</th>
                <th className="px-6 py-4">Threshold</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                    Checking inventory...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <PackageSearch size={40} className="mb-3 opacity-20" />
                      <p>All products have sufficient stock.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                products.map((product: any) => (
                  <tr key={product.id} className="hover:bg-gray-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden">
                          {product.images && product.images[0] ? (
                            <img src={product.images[0]} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-gray-400">?</div>
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 cursor-pointer hover:underline" onClick={() => navigate(`/admin/products/add?id=${product.id}`)}>{product.name}</div>
                          <div className="text-xs text-gray-500">SKU: {product.sku || 'N/A'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <AlertTriangle size={16} className={(product.stock ?? product.stock_quantity) === 0 ? "text-red-500" : "text-amber-500"} />
                        <span className={`font-medium ${(product.stock ?? product.stock_quantity) === 0 ? "text-red-600" : "text-amber-600"}`}>
                          {product.stock ?? product.stock_quantity ?? 0} left
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      Alert at 5
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleUpdateStock(product.id, product.stock ?? product.stock_quantity ?? 0)}
                        className="rounded-full bg-gray-100 px-4 py-1.5 text-xs font-medium text-gray-900 hover:bg-gray-200 transition-colors"
                      >
                        Update Stock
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
