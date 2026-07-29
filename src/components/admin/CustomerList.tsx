import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { 
  Search, 
  Phone, 
  Mail, 
  ShoppingBag, 
  IndianRupee,
  MapPin,
  ChevronLeft,
  ChevronRight,
  MessageCircle
} from 'lucide-react';
import CustomerDetailModal from './CustomerDetailModal';

export interface Customer {
  customer_phone: string;
  customer_name: string;
  customer_email: string;
  total_orders: number;
  total_spent: number;
  last_order_date: string;
  addresses: string[];
}

export default function CustomerList() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  useEffect(() => {
    fetchCustomers();
  }, [searchQuery]);

  const fetchCustomers = async () => {
    setLoading(true);
    
    let query = supabase
      .from('orders')
      .select('customer_phone, customer_name, customer_email, amount, created_at, full_address')
      .order('created_at', { ascending: false });

    if (searchQuery) {
      query = query.or(`customer_name.ilike.%${searchQuery}%,customer_phone.ilike.%${searchQuery}%`);
    }

    const { data } = await query;
    
    // Aggregate by phone number
    const customerMap: Record<string, Customer> = {};
    
    data?.forEach(order => {
      const phone = order.customer_phone;
      if (!phone) return;
      
      if (!customerMap[phone]) {
        customerMap[phone] = {
          customer_phone: phone,
          customer_name: order.customer_name || 'Anonymous',
          customer_email: order.customer_email || '',
          total_orders: 0,
          total_spent: 0,
          last_order_date: order.created_at,
          addresses: []
        };
      }
      
      customerMap[phone].total_orders += 1;
      customerMap[phone].total_spent += order.amount || 0;
      if (order.full_address && !customerMap[phone].addresses.includes(order.full_address)) {
        customerMap[phone].addresses.push(order.full_address);
      }
    });
    
    setCustomers(Object.values(customerMap).sort((a, b) => b.total_spent - a.total_spent));
    setLoading(false);
  };

  const openWhatsApp = (phone: string, name: string) => {
    const message = `Hi ${name}, thank you for being a valued customer! We have new offers for you.`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:border-black outline-none"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Customer</th>
              <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Contact</th>
              <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Orders</th>
              <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Total Spent</th>
              <th className="w-20 px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-12">
                  <div className="animate-spin w-6 h-6 border-2 border-black border-t-transparent rounded-full mx-auto" />
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-12 text-gray-500">
                  No customers found
                </td>
              </tr>
            ) : (
              customers.map((customer) => (
                <tr key={customer.customer_phone} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center font-bold">
                        {customer.customer_name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{customer.customer_name}</p>
                        <p className="text-xs text-gray-500">Last order: {new Date(customer.last_order_date).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Phone className="w-3 h-3" />
                        {customer.customer_phone}
                      </div>
                      {customer.customer_email && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail className="w-3 h-3" />
                          {customer.customer_email}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      <ShoppingBag className="w-3 h-3" />
                      {customer.total_orders}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-bold text-gray-900">₹{customer.total_spent.toLocaleString('en-IN')}</p>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openWhatsApp(customer.customer_phone, customer.customer_name)}
                        className="p-2 hover:bg-green-50 text-green-600 rounded-lg"
                        title="Message on WhatsApp"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSelectedCustomer(customer)}
                        className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
                      >
                        View
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Customer Detail Modal */}
      {selectedCustomer && (
        <CustomerDetailModal 
          customer={selectedCustomer} 
          onClose={() => setSelectedCustomer(null)} 
        />
      )}
    </div>
  );
}
