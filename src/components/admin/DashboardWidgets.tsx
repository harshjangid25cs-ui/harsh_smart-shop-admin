import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { TrendingUp, ShoppingBag, ArrowRight } from 'lucide-react';

export function TopProducts() {
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    fetchTopProducts();
  }, []);

  const fetchTopProducts = async () => {
    // Get products with most orders
    const { data } = await supabase
      .from('order_items')
      .select('product_name, product_id, quantity')
      .order('quantity', { ascending: false })
      .limit(5);
    
    // Aggregate by product
    const aggregated = data?.reduce((acc: any, item: any) => {
      if (!acc[item.product_id]) {
        acc[item.product_id] = { ...item, total_sold: 0 };
      }
      acc[item.product_id].total_sold += item.quantity;
      return acc;
    }, {});
    
    setProducts(Object.values(aggregated || {}).slice(0, 5));
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-900">Top Selling Products</h3>
        <TrendingUp className="w-5 h-5 text-gray-400" />
      </div>
      
      <div className="space-y-3">
        {products.map((product, idx) => (
          <div key={product.product_id || idx} className="flex items-center gap-3">
            <span className="text-lg font-bold text-gray-300 w-6">#{idx + 1}</span>
            <div className="flex-1">
              <p className="font-medium text-sm text-gray-900 truncate">{product.product_name}</p>
              <p className="text-xs text-gray-500">{product.total_sold} sold</p>
            </div>
          </div>
        ))}
      </div>
      
      <a 
        href="/admin/products" 
        className="mt-4 flex items-center justify-center gap-2 text-sm font-bold text-gray-600 hover:text-black pt-4 border-t border-gray-100"
      >
        View All Products <ArrowRight className="w-4 h-4" />
      </a>
    </div>
  );
}

export function RecentOrders() {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    fetchRecentOrders();
  }, []);

  const fetchRecentOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select('id, customer_name, amount, status, created_at')
      .order('created_at', { ascending: false })
      .limit(5);
    
    setOrders(data || []);
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    shipped: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-900">Recent Orders</h3>
        <ShoppingBag className="w-5 h-5 text-gray-400" />
      </div>
      
      <div className="space-y-3">
        {orders.map((order) => (
          <div key={order.id} className="flex items-center justify-between py-2">
            <div>
              <p className="font-medium text-sm text-gray-900">{order.customer_name}</p>
              <p className="text-xs text-gray-500">
                #{order.id.slice(0, 8).toUpperCase()}
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold text-sm">₹{order.amount}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[order.status] || 'bg-gray-100'}`}>
                {order.status}
              </span>
            </div>
          </div>
        ))}
      </div>
      
      <a 
        href="/admin/orders" 
        className="mt-4 flex items-center justify-center gap-2 text-sm font-bold text-gray-600 hover:text-black pt-4 border-t border-gray-100"
      >
        View All Orders <ArrowRight className="w-4 h-4" />
      </a>
    </div>
  );
}
