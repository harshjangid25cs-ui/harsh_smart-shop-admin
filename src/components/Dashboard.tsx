import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Order } from '../types';
import { Package, Clock, CheckCircle2, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';

export default function Dashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrders() {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (data && !error) {
        setOrders(data);
      }
      setLoading(false);
    }
    fetchOrders();
  }, []);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => o.status?.toLowerCase() === 'pending').length;
  const deliveredOrders = orders.filter(o => o.status?.toLowerCase() === 'delivered').length;
  const totalItems = orders.reduce((acc, order) => acc + (order.quantity || 1), 0);

  const stats = [
    { label: 'Total Orders', value: totalOrders, icon: Package, color: 'text-blue-500', bg: 'bg-blue-50' },
    { label: 'Pending Delivery', value: pendingOrders, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50' },
    { label: 'Delivered', value: deliveredOrders, icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50' },
    { label: 'Items Sold', value: totalItems, icon: TrendingUp, color: 'text-purple-500', bg: 'bg-purple-50' },
  ];

  if (loading) {
    return <div className="flex h-64 items-center justify-center text-sm text-gray-500 animate-pulse">Loading statistics...</div>;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-in fade-in duration-300">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900">Dashboard</h1>
        <p className="mt-2 text-sm text-gray-500">Overview of your Cash-on-Delivery operations.</p>
      </header>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="flex flex-col justify-between rounded-3xl bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">{stat.label}</span>
                <div className={`flex h-10 w-10 items-center justify-center rounded-full ${stat.bg}`}>
                  <Icon size={18} className={stat.color} />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-semibold tracking-tight text-gray-900">{stat.value}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl bg-white shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100 overflow-hidden">
        <div className="border-b border-gray-100 px-6 py-5">
          <h2 className="text-lg font-medium text-gray-900">Recent Activity</h2>
        </div>
        <div className="p-0">
          {orders.length === 0 ? (
            <div className="px-6 py-8 text-center text-sm text-gray-500">No orders found.</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {orders.slice(0, 5).map((order, i) => (
                <div key={order.id || i} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                      <Package size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{order.customer_name}</p>
                      <p className="text-xs text-gray-500">{order.city} • {order.product_variant}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize
                      ${order.status?.toLowerCase() === 'delivered' ? 'bg-green-100 text-green-800' : 
                        order.status?.toLowerCase() === 'pending' ? 'bg-amber-100 text-amber-800' : 
                        'bg-gray-100 text-gray-800'}`}>
                      {order.status || 'Pending'}
                    </span>
                    <p className="mt-1 text-xs text-gray-400">
                      {order.created_at ? format(new Date(order.created_at), 'MMM d, h:mm a') : 'N/A'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
