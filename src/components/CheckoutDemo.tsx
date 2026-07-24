import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { ShoppingCart, Package } from 'lucide-react';
import { format } from 'date-fns';

export default function CheckoutDemo() {
  const [products, setProducts] = useState<any[]>([]);
  const [customerOrders, setCustomerOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [orderStatus, setOrderStatus] = useState('');

  useEffect(() => {
    // Phase 4: Initial Fetch
    fetchProducts();
    fetchOrders();
    
    // Phase 3: REAL-TIME SUBSCRIPTION for Products
    const productsSubscription = supabase
      .channel('products_channel')
      .on('postgres_changes', 
        { 
          event: '*', // INSERT, UPDATE, DELETE
          schema: 'public', 
          table: 'products',
          filter: 'is_active=eq.true'
        }, 
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setProducts(prev => [payload.new, ...prev]);
          }
          if (payload.eventType === 'UPDATE') {
            setProducts(prev => prev.map(p => 
              p.id === payload.new.id ? payload.new : p
            ));
          }
          if (payload.eventType === 'DELETE') {
            setProducts(prev => prev.filter(p => p.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    // REAL-TIME SUBSCRIPTION for Orders
    const ordersSubscription = supabase
      .channel('orders_channel')
      .on('postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setCustomerOrders(prev => [payload.new, ...prev]);
          }
          if (payload.eventType === 'UPDATE') {
            setCustomerOrders(prev => prev.map(o => 
              o.id === payload.new.id ? payload.new : o
            ));
          }
        }
      )
      .subscribe();
      
    return () => {
      supabase.removeChannel(productsSubscription);
      supabase.removeChannel(ordersSubscription);
    };
  }, []);
  
  const fetchProducts = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .gt('stock', 0)
      .order('created_at', { ascending: false });
      
    setProducts(data || []);
    setLoading(false);
  };

  const fetchOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('email', 'test@example.com')
      .order('created_at', { ascending: false });
      
    setCustomerOrders(data || []);
  };

  const handleBuy = async (product: any) => {
    setOrderStatus(`Processing order for ${product.name}...`);
    try {
      // Phase 5: Order Link
      const { error: orderError } = await supabase.from('orders').insert({
        customer_name: 'Test Customer',
        email: 'test@example.com',
        phone: '555-0123',
        address: '123 Test St',
        city: 'Test City',
        product_variant: product.name,
        quantity: 1,
        total_amount: product.price,
        status: 'pending'
      });
      
      if (orderError) throw orderError;
      
      // Decrease stock to complete the loop
      await supabase
        .from('products')
        .update({ stock: product.stock - 1 })
        .eq('id', product.id);

      setOrderStatus(`Success! Ordered ${product.name}.`);
      setTimeout(() => setOrderStatus(''), 3000);
    } catch (err: any) {
      setOrderStatus(`Error: ${err.message}`);
    }
  };

  const getStatusColor = (status: string) => {
    switch(status?.toLowerCase()) {
      case 'pending': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'processing': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'shipped': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'delivered': return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-5xl mx-auto">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Customer Storefront</h1>
            <p className="text-gray-500 mt-2">Live sync enabled. Add a product in Admin to see it appear here instantly.</p>
          </div>
          <div className="bg-white p-3 rounded-full shadow-sm">
            <ShoppingCart className="text-gray-400" />
          </div>
        </header>

        {orderStatus && (
          <div className="mb-8 p-4 bg-black text-white rounded-xl text-center font-medium shadow-lg animate-in slide-in-from-top-4">
            {orderStatus}
          </div>
        )}

        {customerOrders.length > 0 && (
          <div className="mb-12">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Package className="text-gray-400" />
              My Orders
            </h2>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 border-b border-gray-100 text-xs font-medium uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Item</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Status (Live)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {customerOrders.map(order => (
                    <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {order.product_variant}
                      </td>
                      <td className="px-6 py-4">
                        {order.created_at ? format(new Date(order.created_at), 'MMM d, yyyy') : 'N/A'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${getStatusColor(order.status)} transition-colors duration-300`}>
                          {order.status || 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-20 text-gray-400 animate-pulse">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <ShoppingCart className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900">Store is empty</h3>
            <p className="text-gray-500 mt-1">No active products found. Add products in the admin dashboard.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map(product => (
              <div key={product.id} className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col">
                <div className="aspect-[4/3] bg-gray-100 relative overflow-hidden">
                  {product.images?.[0] ? (
                    <img 
                      src={product.images[0]} 
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://placehold.co/600x400/f3f4f6/a1a1aa?text=No+Image';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      No Image
                    </div>
                  )}
                  {product.stock < 5 && product.stock > 0 && (
                    <div className="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                      Only {product.stock} left
                    </div>
                  )}
                </div>
                
                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">{product.category || 'Product'}</div>
                  <h3 className="font-bold text-lg text-gray-900 line-clamp-1 mb-2">{product.name}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2 h-10 mb-4 flex-1">
                    {product.description}
                  </p>
                  
                  <div className="flex items-end justify-between mb-5">
                    <div>
                      <span className="text-2xl font-bold text-gray-900">₹{(product.price / 100).toFixed(2)}</span>
                      {product.compare_price && product.compare_price > product.price && (
                        <span className="ml-2 text-sm text-gray-400 line-through">
                          ₹{(product.compare_price / 100).toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => handleBuy(product)}
                    disabled={product.stock === 0}
                    className="w-full bg-black text-white py-3 rounded-xl font-medium hover:bg-gray-800 disabled:bg-gray-200 disabled:text-gray-400 transition-colors active:scale-[0.98]"
                  >
                    {product.stock === 0 ? 'Out of Stock' : 'Buy Now (COD)'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
