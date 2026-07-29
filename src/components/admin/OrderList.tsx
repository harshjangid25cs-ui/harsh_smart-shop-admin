import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { 
  Search, 
  Filter, 
  Download, 
  Phone, 
  MapPin, 
  Package,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Printer
} from 'lucide-react';
import OrderDetailModal from './OrderDetailModal';

export interface Order {
  id: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  full_address: string;
  pincode: string;
  amount: number;
  cod_amount?: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
  order_items: any[];
  total_items: number;
  phone_verified?: boolean;
  created_at: string;
  tracking_id?: string;
}

const STATUS_FLOW = [
  { id: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  { id: 'confirmed', label: 'Confirmed', color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
  { id: 'shipped', label: 'Shipped', color: 'bg-purple-100 text-purple-800', icon: Truck },
  { id: 'delivered', label: 'Delivered', color: 'bg-green-100 text-green-800', icon: Package },
  { id: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-800', icon: XCircle },
];

export default function OrderList() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('today');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  
  const itemsPerPage = 20;

  useEffect(() => {
    fetchOrders();
  }, [currentPage, statusFilter, dateFilter, searchQuery]);

  const fetchOrders = async () => {
    setLoading(true);
    
    let query = supabase
      .from('orders')
      .select('*', { count: 'exact' })
      .range((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage - 1)
      .order('created_at', { ascending: false });

    if (statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }

    if (dateFilter === 'today') {
      query = query.gte('created_at', new Date().toISOString().split('T')[0]);
    } else if (dateFilter === 'week') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      query = query.gte('created_at', weekAgo.toISOString());
    } else if (dateFilter === 'month') {
      const monthAgo = new Date();
      monthAgo.setDate(monthAgo.getDate() - 30);
      query = query.gte('created_at', monthAgo.toISOString());
    }

    if (searchQuery) {
      query = query.or(`customer_name.ilike.%${searchQuery}%,customer_phone.ilike.%${searchQuery}%,id.ilike.%${searchQuery}%`);
    }

    const { data, count, error } = await query;
    
    if (error) {
      console.error('Fetch error:', error);
      setLoading(false);
      return;
    }

    setOrders(data || []);
    setTotalCount(count || 0);
    setLoading(false);
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId);

    if (!error) {
      await sendStatusNotification(orderId, newStatus);
      fetchOrders();
    }
  };

  const sendStatusNotification = async (orderId: string, status: string) => {
    console.log(`Notification: Order ${orderId} is now ${status}`);
  };

  const exportToCSV = () => {
    const headers = ['Order ID', 'Date', 'Customer', 'Phone', 'Address', 'Pincode', 'Amount', 'Status'];
    const csvContent = [
      headers.join(','),
      ...orders.map(o => [
        o.id,
        new Date(o.created_at).toLocaleDateString('en-IN'),
        o.customer_name,
        o.customer_phone,
        `"${o.full_address?.replace(/"/g, '""') || ''}"`,
        o.pincode,
        o.amount,
        o.status
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const getNextStatus = (current: string) => {
    const flow = ['pending', 'confirmed', 'shipped', 'delivered'];
    const idx = flow.indexOf(current);
    return idx < flow.length - 1 && idx >= 0 ? flow[idx + 1] : null;
  };

  const totalPages = Math.ceil(totalCount / itemsPerPage) || 1;

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {STATUS_FLOW.map((status) => {
          return (
            <div 
              key={status.id}
              onClick={() => setStatusFilter(statusFilter === status.id ? 'all' : status.id)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                statusFilter === status.id 
                  ? 'border-black bg-gray-50' 
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <status.icon className="w-4 h-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-600">{status.label}</span>
              </div>
              <p className="text-2xl font-bold">{statusFilter === status.id ? totalCount : '-'}</p>
            </div>
          );
        })}
      </div>

      {/* Filters & Actions */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between">
          <div className="flex gap-3 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, phone, or order ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:border-black outline-none"
              />
            </div>
            
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-200 text-sm"
            >
              <option value="today">Today</option>
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
              <option value="all">All Time</option>
            </select>
          </div>

          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-bold hover:bg-gray-50"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Order ID</th>
              <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Customer</th>
              <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Amount</th>
              <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Status</th>
              <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Date</th>
              <th className="w-32 px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center py-12">
                  <div className="animate-spin w-6 h-6 border-2 border-black border-t-transparent rounded-full mx-auto" />
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-12 text-gray-500">
                  <Package className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>No orders found</p>
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const statusConfig = STATUS_FLOW.find(s => s.id === order.status) || STATUS_FLOW[0];
                const nextStatus = getNextStatus(order.status);
                
                return (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <p className="font-mono font-bold text-gray-900">#{order.id.slice(0, 8).toUpperCase()}</p>
                      <p className="text-xs text-gray-500">{order.total_items || order.order_items?.length || 0} items</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium text-gray-900">{order.customer_name}</p>
                      <div className="flex items-center gap-1 text-sm text-gray-500">
                        <Phone className="w-3 h-3" />
                        {order.customer_phone}
                        {order.phone_verified && (
                          <span className="text-green-600 text-xs ml-1">(Verified)</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-bold text-gray-900">₹{order.amount?.toLocaleString('en-IN')}</p>
                      <p className="text-xs text-gray-500">COD</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.color}`}>
                        {statusConfig.label}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600">
                      {new Date(order.created_at).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        {nextStatus && (
                          <button
                            onClick={() => updateOrderStatus(order.id, nextStatus)}
                            className="px-3 py-1.5 bg-black text-white text-xs font-bold rounded-lg hover:bg-gray-800"
                          >
                            Mark {nextStatus}
                          </button>
                        )}
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="p-2 hover:bg-gray-100 rounded-lg"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Page {currentPage} of {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <OrderDetailModal 
          order={selectedOrder} 
          onClose={() => setSelectedOrder(null)}
          onStatusChange={fetchOrders}
        />
      )}
    </div>
  );
}
