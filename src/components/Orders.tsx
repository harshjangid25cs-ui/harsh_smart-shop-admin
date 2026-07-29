import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Order } from '../types';
import { Search, Filter, ChevronDown, PackageCheck } from 'lucide-react';
import { format } from 'date-fns';

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState<string | number | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data && !error) {
      setOrders(data);
    }
    setLoading(false);
  }

  const handleStatusChange = async (id: string | number | undefined, newStatus: string) => {
    if (!id) return;
    setUpdatingId(id);
    
    // Optimistic update
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
    
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', id);
      
    if (error) {
      // Revert on error
      console.error(error);
      fetchOrders();
    }
    
    setUpdatingId(null);
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.customer_name?.toLowerCase().includes(search.toLowerCase()) || 
      order.email?.toLowerCase().includes(search.toLowerCase()) ||
      order.city?.toLowerCase().includes(search.toLowerCase());
      
    const matchesStatus = statusFilter === 'all' || order.status?.toLowerCase() === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-in fade-in duration-300">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900">Orders</h1>
          <p className="mt-2 text-sm text-gray-500">Manage and track your customer orders.</p>
        </div>
      </header>

      <div className="rounded-3xl bg-white shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100 overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by name, email, or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition-all focus:bg-white focus:ring-2 focus:ring-black/10"
            />
          </div>
          <div className="relative flex items-center gap-2">
            <Filter size={18} className="text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none rounded-xl bg-gray-50 py-2.5 pl-4 pr-10 text-sm font-medium text-gray-700 outline-none transition-all focus:bg-white focus:ring-2 focus:ring-black/10"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500" />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="border-b border-gray-100 bg-gray-50/50 text-xs font-medium uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Location</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    Loading orders...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <PackageCheck size={40} className="mb-3 opacity-20" />
                      <p>No orders found matching your criteria.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order, i) => (
                  <tr key={order.id || i} className="hover:bg-gray-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{order.customer_name}</div>
                      <div className="mt-0.5 text-xs text-gray-500">{order.email}</div>
                      <div className="text-xs text-gray-500">{order.phone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{order.product_variant}</div>
                      <div className="mt-0.5 text-xs text-gray-500">Qty: {order.quantity}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-gray-900">{order.city}</div>
                      <div className="mt-0.5 max-w-[150px] truncate text-xs text-gray-500" title={order.address}>
                        {order.address}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {order.created_at ? format(new Date(order.created_at), 'MMM d, yyyy') : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="relative inline-block">
                        <select
                          disabled={updatingId === order.id}
                          value={order.status?.toLowerCase() || 'pending'}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className={`appearance-none rounded-full px-3 py-1 pr-7 text-xs font-medium outline-none cursor-pointer transition-colors ${
                            updatingId === order.id ? 'opacity-50' : ''
                          } ${
                            order.status?.toLowerCase() === 'delivered' ? 'bg-green-100 text-green-800' :
                            order.status?.toLowerCase() === 'pending' ? 'bg-amber-100 text-amber-800' :
                            order.status?.toLowerCase() === 'cancelled' ? 'bg-red-100 text-red-800' :
                            'bg-blue-100 text-blue-800'
                          }`}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-60" />
                      </div>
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
