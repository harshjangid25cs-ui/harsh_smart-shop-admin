import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Download, TrendingUp } from 'lucide-react';

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    bestSellers: [] as any[],
  });

  useEffect(() => {
    fetchAnalytics();
  }, []);

  async function fetchAnalytics() {
    // In a real app, we'd do aggregation via RPC or views
    // Here we'll fetch orders and aggregate in JS for demo
    const { data: items } = await supabase.from('orders').select('*');
    
    const productSales: Record<string, { name: string; revenue: number; qty: number }> = {};

    (items || []).forEach((item: any) => {
      if (item.status === 'issue' || item.status === 'cancelled') return;
      
      const prodName = item.product_variant || 'Unknown';
      const revenue = Number(item.total_amount) || 0;
      
      if (!productSales[prodName]) {
        productSales[prodName] = { name: prodName, revenue: 0, qty: 0 };
      }
      productSales[prodName].qty += item.quantity || 1;
    });

    const bestSellers = Object.values(productSales).sort((a, b) => b.qty - a.qty).slice(0, 5);
    
    setData({ bestSellers });
    setLoading(false);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-in fade-in duration-300">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900">Analytics</h1>
          <p className="mt-2 text-sm text-gray-500">Understand your store's performance.</p>
        </div>
      </header>

      {loading ? (
        <div className="p-12 text-center text-gray-500">Loading analytics...</div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {/* Best Sellers List */}
          <div className="rounded-3xl bg-white shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100 overflow-hidden flex flex-col">
            <div className="border-b border-gray-100 px-6 py-5">
              <h2 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                <TrendingUp size={18} className="text-black" />
                Best Selling Products
              </h2>
            </div>
            <div className="flex-1 overflow-auto p-0">
              {data.bestSellers.length === 0 ? (
                <div className="p-6 text-center text-sm text-gray-500">No sales yet.</div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {data.bestSellers.map((product, i) => (
                    <div key={i} className="px-6 py-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-500">
                          {i + 1}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{product.name}</p>
                        </div>
                      </div>
                      <div className="text-right font-medium text-gray-900">
                        {product.qty} units sold
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
