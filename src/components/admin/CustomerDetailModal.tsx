import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { X, Phone, Mail, MapPin, ShoppingBag, Calendar } from 'lucide-react';
import { Customer } from './CustomerList';

interface Props {
  customer: Customer;
  onClose: () => void;
}

export default function CustomerDetailModal({ customer, onClose }: Props) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomerOrders();
  }, []);

  const fetchCustomerOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('customer_phone', customer.customer_phone)
      .order('created_at', { ascending: false });
    
    setOrders(data || []);
    setLoading(false);
  };

  const avgOrder = customer.total_orders > 0 
    ? Math.round(customer.total_spent / customer.total_orders) 
    : 0;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between z-10">
          <h2 className="text-xl font-bold">Customer Details</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Customer Info */}
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-full bg-black text-white flex items-center justify-center text-2xl font-bold">
              {customer.customer_name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-lg font-bold">{customer.customer_name}</h3>
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                <span className="flex items-center gap-1">
                  <Phone className="w-4 h-4" /> {customer.customer_phone}
                </span>
                {customer.customer_email && (
                  <span className="flex items-center gap-1">
                    <Mail className="w-4 h-4" /> {customer.customer_email}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold">{customer.total_orders}</p>
              <p className="text-xs text-gray-500">Total Orders</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold">₹{customer.total_spent.toLocaleString()}</p>
              <p className="text-xs text-gray-500">Total Spent</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold">₹{avgOrder.toLocaleString()}</p>
              <p className="text-xs text-gray-500">Avg. Order</p>
            </div>
          </div>

          {/* Addresses */}
          <div>
            <h4 className="font-bold mb-3">Delivery Addresses</h4>
            <div className="space-y-2">
              {customer.addresses.map((addr: string, idx: number) => (
                <div key={idx} className="flex items-start gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{addr}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Order History */}
          <div>
            <h4 className="font-bold mb-3">Order History</h4>
            {loading ? (
              <div className="py-8 text-center">
                <div className="animate-spin w-6 h-6 border-2 border-black border-t-transparent rounded-full mx-auto" />
              </div>
            ) : orders.length === 0 ? (
              <p className="text-sm text-gray-500 py-4">No order history available</p>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div key={order.id} className="border border-gray-200 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono font-bold">#{order.id.slice(0,8).toUpperCase()}</span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(order.created_at).toLocaleDateString()}
                      </span>
                      <span className="font-bold">₹{order.amount}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      {order.total_items || order.order_items?.length || 1} items
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
