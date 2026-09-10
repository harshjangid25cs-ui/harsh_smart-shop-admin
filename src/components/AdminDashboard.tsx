import { useState, useEffect, useMemo } from 'react';
import { 
  IndianRupee, 
  Package, 
  Clock, 
  CheckCircle2, 
  Truck, 
  AlertTriangle, 
  TrendingUp, 
  Search, 
  Filter, 
  Plus, 
  Edit3, 
  Eye, 
  EyeOff, 
  RefreshCw, 
  Ticket, 
  Phone, 
  Send, 
  ChevronRight,
  MoreVertical,
  Minus,
  Sparkles,
  ShoppingBag,
  Zap,
  Tag
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import AdminOrderDetailModal, { AdminOrder } from './AdminOrderDetailModal';
import AdminEditProductModal, { ProductItem } from './AdminEditProductModal';

export interface CouponItem {
  id: string;
  code: string;
  discount_type: 'percentage' | 'flat';
  discount_value: number;
  min_order_value?: number;
  is_active: boolean;
  used_count?: number;
  created_at?: string;
}

export default function AdminDashboard() {
  // Navigation active tab: 'orders' | 'products' | 'coupons'
  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'coupons'>('orders');

  // Data states
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [coupons, setCoupons] = useState<CouponItem[]>([
    { id: '1', code: 'WELCOME10', discount_type: 'percentage', discount_value: 10, min_order_value: 499, is_active: true, used_count: 14 },
    { id: '2', code: 'COD50', discount_type: 'flat', discount_value: 50, min_order_value: 299, is_active: true, used_count: 32 },
    { id: '3', code: 'SMART20', discount_type: 'percentage', discount_value: 20, min_order_value: 999, is_active: false, used_count: 8 },
  ]);

  const [loading, setLoading] = useState(true);

  // Search & Filter States
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');

  // Modals
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [isEditProductModalOpen, setIsEditProductModalOpen] = useState(false);

  // Coupon Creation Form
  const [showAddCouponModal, setShowAddCouponModal] = useState(false);
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percentage' | 'flat'>('percentage');
  const [newCouponValue, setNewCouponValue] = useState<number>(10);
  const [newCouponMinOrder, setNewCouponMinOrder] = useState<number>(0);

  // Initial Fetch & Real-Time Supabase Setup
  useEffect(() => {
    fetchAllData();

    // Setup Realtime postgres subscriptions
    const orderSubscription = supabase
      .channel('public:orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setOrders(prev => [payload.new as AdminOrder, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setOrders(prev => prev.map(o => o.id === payload.new.id ? { ...o, ...payload.new } : o));
        } else if (payload.eventType === 'DELETE') {
          setOrders(prev => prev.filter(o => o.id !== payload.old.id));
        }
      })
      .subscribe();

    const productSubscription = supabase
      .channel('public:products')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setProducts(prev => [payload.new as ProductItem, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setProducts(prev => prev.map(p => p.id === payload.new.id ? { ...p, ...payload.new } : p));
        } else if (payload.eventType === 'DELETE') {
          setProducts(prev => prev.filter(p => p.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(orderSubscription);
      supabase.removeChannel(productSubscription);
    };
  }, []);

  async function fetchAllData() {
    setLoading(true);
    await Promise.all([fetchOrders(), fetchProducts(), fetchCoupons()]);
    setLoading(false);
  }

  async function fetchOrders() {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (data && !error) {
      setOrders(data as AdminOrder[]);
    }
  }

  async function fetchProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (data && !error) {
      setProducts(data as ProductItem[]);
    }
  }

  async function fetchCoupons() {
    const { data, error } = await supabase
      .from('seller_promotions')
      .select('*');

    if (data && !error && data.length > 0) {
      const mapped = data.map((c: any) => ({
        id: c.id,
        code: c.code,
        discount_type: c.discount_type || 'percentage',
        discount_value: c.discount_value,
        min_order_value: c.min_order_value || 0,
        is_active: c.status === 'active',
        used_count: c.used_count || 0
      }));
      setCoupons(mapped);
    }
  }

  // Analytics Calculations
  const analytics = useMemo(() => {
    // Confirmed / Delivered orders revenue
    const eligibleOrders = orders.filter(o => {
      const st = (o.status || '').toLowerCase();
      return st === 'confirmed' || st === 'shipped' || st === 'delivered';
    });

    const totalRevenue = eligibleOrders.reduce((sum, o) => {
      return sum + (o.cod_amount ?? o.amount ?? 0);
    }, 0);

    const pendingCount = orders.filter(o => (o.status || '').toLowerCase() === 'pending').length;
    const confirmedCount = orders.filter(o => (o.status || '').toLowerCase() === 'confirmed').length;
    const shippedCount = orders.filter(o => (o.status || '').toLowerCase() === 'shipped').length;
    const deliveredCount = orders.filter(o => (o.status || '').toLowerCase() === 'delivered').length;
    const cancelledCount = orders.filter(o => (o.status || '').toLowerCase() === 'cancelled').length;

    const completedCount = confirmedCount + shippedCount + deliveredCount;
    const aov = completedCount > 0 ? Math.round(totalRevenue / completedCount) : 0;

    const lowStockCount = products.filter(p => {
      const qty = p.stock ?? p.stock_quantity ?? 0;
      return qty < 5;
    }).length;

    return {
      totalRevenue,
      pendingCount,
      confirmedCount,
      shippedCount,
      deliveredCount,
      cancelledCount,
      totalOrders: orders.length,
      aov,
      lowStockCount
    };
  }, [orders, products]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const q = orderSearch.toLowerCase();
      const matchesSearch = 
        !q ||
        o.customer_name?.toLowerCase().includes(q) ||
        o.phone?.includes(q) ||
        String(o.id).toLowerCase().includes(q) ||
        o.pincode?.includes(q);

      const st = (o.status || 'pending').toLowerCase();
      const matchesStatus = orderStatusFilter === 'all' || st === orderStatusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const q = productSearch.toLowerCase();
      const matchesSearch = 
        !q || 
        p.name?.toLowerCase().includes(q) || 
        p.category?.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q);

      const matchesCat = productCategoryFilter === 'all' || p.category?.toLowerCase() === productCategoryFilter.toLowerCase();

      return matchesSearch && matchesCat;
    });
  }, [products, productSearch, productCategoryFilter]);

  // Category Options
  const categoriesList = useMemo(() => {
    const set = new Set<string>();
    products.forEach(p => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [products]);

  // Inline Stock Adjuster
  const handleStockChange = async (productId: string, currentStock: number, delta: number) => {
    const newQty = Math.max(0, currentStock + delta);
    // Optimistic update
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, stock: newQty, stock_quantity: newQty } : p));

    const { error } = await supabase
      .from('products')
      .update({ 
        stock: newQty, 
        stock_quantity: newQty, 
        status: newQty > 0 ? 'active' : 'out_of_stock' 
      })
      .eq('id', productId);

    if (error) {
      console.error(error);
      fetchProducts(); // revert
    }
  };

  // Toggle Active/Inactive Product
  const handleToggleProductActive = async (productId: string, currentActive: boolean) => {
    const newActive = !currentActive;
    // Optimistic update
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, is_active: newActive, status: newActive ? 'active' : 'archived' } : p));

    const { error } = await supabase
      .from('products')
      .update({ is_active: newActive, status: newActive ? 'active' : 'archived' })
      .eq('id', productId);

    if (error) {
      console.error(error);
      fetchProducts();
    }
  };

  // Coupon Toggle Status
  const handleToggleCoupon = async (couponId: string, currentActive: boolean) => {
    const updatedStatus = !currentActive;
    setCoupons(prev => prev.map(c => c.id === couponId ? { ...c, is_active: updatedStatus } : c));

    await supabase
      .from('seller_promotions')
      .update({ status: updatedStatus ? 'active' : 'disabled' })
      .eq('id', couponId);
  };

  // Add Custom Coupon
  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode.trim()) return;

    const newCoupon: CouponItem = {
      id: Date.now().toString(),
      code: newCouponCode.trim().toUpperCase(),
      discount_type: newCouponType,
      discount_value: newCouponValue,
      min_order_value: newCouponMinOrder,
      is_active: true,
      used_count: 0
    };

    setCoupons([newCoupon, ...coupons]);
    setShowAddCouponModal(false);

    // Persist to Supabase if table exists
    await supabase.from('seller_promotions').insert({
      code: newCoupon.code,
      discount_type: newCoupon.discount_type,
      discount_value: newCoupon.discount_value,
      start_date: new Date().toISOString(),
      end_date: new Date(Date.now() + 365*24*60*60*1000).toISOString(),
      status: 'active'
    });

    setNewCouponCode('');
    setNewCouponValue(10);
    setNewCouponMinOrder(0);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 animate-in fade-in duration-300 pb-16">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-black tracking-tight text-gray-900">Admin Control Panel</h1>
            <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full border border-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Sync
            </span>
          </div>
          <p className="mt-1 text-sm text-gray-500">Real-time COD order management, inventory control & analytics.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchAllData}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium text-xs rounded-2xl shadow-2xs transition-all"
            title="Refresh All Data"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Sync DB</span>
          </button>
        </div>
      </div>

      {/* 1. 📊 Real-Time Analytics & Key Performance Indicator (KPI) Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Revenue */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 to-black p-6 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Total Revenue (COD)</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white backdrop-blur-md">
              <IndianRupee size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-black tracking-tight">₹{analytics.totalRevenue.toLocaleString('en-IN')}</span>
          </div>
          <p className="mt-2 text-xs text-gray-400">From confirmed & delivered orders</p>
        </div>

        {/* Total Orders Summary */}
        <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Orders Overview</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Package size={20} />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-black text-gray-900">{analytics.totalOrders}</span>
              <span className="text-xs text-gray-500 font-medium">Total Orders</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <span className="bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-lg text-[11px] font-bold">
                {analytics.pendingCount} Pending
              </span>
              <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-lg text-[11px] font-bold">
                {analytics.confirmedCount} Confirmed
              </span>
              <span className="bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-lg text-[11px] font-bold">
                {analytics.shippedCount} Shipped
              </span>
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-lg text-[11px] font-bold">
                {analytics.deliveredCount} Delivered
              </span>
            </div>
          </div>
        </div>

        {/* Average Order Value */}
        <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Avg Order Value (AOV)</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-black text-gray-900">₹{analytics.aov.toLocaleString('en-IN')}</span>
            <p className="mt-1 text-xs text-gray-500">Per completed transaction</p>
          </div>
        </div>

        {/* Low Stock Counter */}
        <div className={`rounded-3xl p-6 shadow-sm border transition-all flex flex-col justify-between ${
          analytics.lowStockCount > 0 
            ? 'bg-amber-50/50 border-amber-200' 
            : 'bg-white border-gray-100'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800">Low Stock Alert</span>
            <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
              analytics.lowStockCount > 0 ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-400'
            }`}>
              <AlertTriangle size={20} />
            </div>
          </div>
          <div className="mt-4">
            <span className={`text-3xl font-black ${analytics.lowStockCount > 0 ? 'text-amber-900' : 'text-gray-900'}`}>
              {analytics.lowStockCount}
            </span>
            <p className="mt-1 text-xs text-gray-600 font-medium">
              {analytics.lowStockCount > 0 ? 'Products with stock < 5 items' : 'All items sufficiently stocked'}
            </p>
          </div>
        </div>

      </div>

      {/* Main Section Navigation Tabs */}
      <div className="flex border-b border-gray-200 gap-8">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-4 text-base font-bold transition-all relative flex items-center gap-2 ${
            activeTab === 'orders'
              ? 'text-gray-900 border-b-2 border-black'
              : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <ShoppingBag size={18} />
          <span>Orders Management</span>
          <span className="ml-1 bg-gray-100 text-gray-800 text-xs px-2 py-0.5 rounded-full font-semibold">
            {orders.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('products')}
          className={`pb-4 text-base font-bold transition-all relative flex items-center gap-2 ${
            activeTab === 'products'
              ? 'text-gray-900 border-b-2 border-black'
              : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <Package size={18} />
          <span>Inventory & Products</span>
          <span className="ml-1 bg-gray-100 text-gray-800 text-xs px-2 py-0.5 rounded-full font-semibold">
            {products.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('coupons')}
          className={`pb-4 text-base font-bold transition-all relative flex items-center gap-2 ${
            activeTab === 'coupons'
              ? 'text-gray-900 border-b-2 border-black'
              : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <Ticket size={18} />
          <span>Coupons & Promos</span>
          <span className="ml-1 bg-gray-100 text-gray-800 text-xs px-2 py-0.5 rounded-full font-semibold">
            {coupons.length}
          </span>
        </button>
      </div>

      {/* TAB 1: 🔍 Advanced Order Management */}
      {activeTab === 'orders' && (
        <div className="space-y-5 animate-in fade-in duration-200">
          
          {/* Controls Bar */}
          <div className="flex flex-col md:flex-row gap-4 justify-between bg-white p-4 rounded-3xl border border-gray-100 shadow-2xs">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search by Customer Name, Phone, Order ID, Pincode..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-gray-50 text-sm text-gray-900 outline-none focus:bg-white focus:ring-2 focus:ring-black/10 transition-all"
              />
            </div>

            {/* Status Tabs */}
            <div className="flex flex-wrap items-center gap-1 bg-gray-100/70 p-1 rounded-2xl overflow-x-auto">
              {['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((st) => (
                <button
                  key={st}
                  onClick={() => setOrderStatusFilter(st)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                    orderStatusFilter === st
                      ? 'bg-white text-gray-900 shadow-2xs'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Orders Table */}
          <div className="rounded-3xl bg-white border border-gray-100 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600">
                <thead className="border-b border-gray-100 bg-gray-50/60 text-xs font-bold uppercase tracking-wider text-gray-400">
                  <tr>
                    <th className="px-6 py-4">Order ID & Date</th>
                    <th className="px-6 py-4">Customer Details</th>
                    <th className="px-6 py-4">Location</th>
                    <th className="px-6 py-4">COD Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-gray-400 animate-pulse">
                        Loading live order stream...
                      </td>
                    </tr>
                  ) : filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                        No orders match your search filter.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const st = (order.status || 'pending').toLowerCase();
                      return (
                        <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <p className="font-mono font-bold text-gray-900">#{String(order.id).slice(0, 8).toUpperCase()}</p>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {order.created_at ? new Date(order.created_at).toLocaleDateString('en-IN', {
                                day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                              }) : 'N/A'}
                            </p>
                          </td>

                          <td className="px-6 py-4">
                            <p className="font-semibold text-gray-900">{order.customer_name}</p>
                            <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500">
                              <a href={`tel:${order.phone}`} className="hover:underline text-blue-600 font-mono">
                                {order.phone}
                              </a>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <p className="text-gray-900 font-medium">{order.city}</p>
                            <p className="text-xs text-gray-400 font-mono">Pin: {order.pincode}</p>
                          </td>

                          <td className="px-6 py-4">
                            <p className="font-bold text-gray-900">
                              ₹{(order.cod_amount ?? order.amount ?? 0).toLocaleString('en-IN')}
                            </p>
                            {order.coupon_code && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                                <Tag size={10} /> {order.coupon_code}
                              </span>
                            )}
                          </td>

                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                              st === 'delivered' ? 'bg-green-100 text-green-800' :
                              st === 'shipped' ? 'bg-purple-100 text-purple-800' :
                              st === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                              st === 'cancelled' ? 'bg-red-100 text-red-800' :
                              'bg-amber-100 text-amber-800'
                            }`}>
                              {order.status || 'Pending'}
                            </span>
                          </td>

                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => {
                                setSelectedOrder(order);
                                setIsOrderModalOpen(true);
                              }}
                              className="px-4 py-2 rounded-xl bg-gray-900 text-white text-xs font-bold hover:bg-black transition-all shadow-2xs"
                            >
                              View Details
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: 📦 Inventory Management, Quick Stock Edit & Product Toggle */}
      {activeTab === 'products' && (
        <div className="space-y-5 animate-in fade-in duration-200">
          
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between bg-white p-4 rounded-3xl border border-gray-100 shadow-2xs">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search products by title, SKU, brand, category..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-gray-50 text-sm text-gray-900 outline-none focus:bg-white focus:ring-2 focus:ring-black/10 transition-all"
              />
            </div>

            <div className="flex items-center gap-3">
              <select
                value={productCategoryFilter}
                onChange={(e) => setProductCategoryFilter(e.target.value)}
                className="px-4 py-2.5 rounded-2xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-700 outline-none"
              >
                <option value="all">All Categories</option>
                {categoriesList.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              <button
                onClick={() => {
                  setSelectedProduct({
                    id: Date.now().toString(),
                    name: '',
                    price: 499,
                    stock: 10,
                    category: 'General',
                    is_active: true
                  });
                  setIsEditProductModalOpen(true);
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-black text-white text-xs font-bold hover:bg-gray-800 transition-all shadow-2xs"
              >
                <Plus size={16} />
                <span>Add Product</span>
              </button>
            </div>
          </div>

          {/* Products Table */}
          <div className="rounded-3xl bg-white border border-gray-100 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600">
                <thead className="border-b border-gray-100 bg-gray-50/60 text-xs font-bold uppercase tracking-wider text-gray-400">
                  <tr>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Price (₹)</th>
                    <th className="px-6 py-4">Quick Stock Adjuster</th>
                    <th className="px-6 py-4">Storefront Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-gray-400 animate-pulse">
                        Loading products catalog...
                      </td>
                    </tr>
                  ) : filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                        No products found matching search.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((prod) => {
                      const stockVal = prod.stock ?? prod.stock_quantity ?? 0;
                      const isActive = prod.is_active !== undefined ? prod.is_active : prod.status !== 'archived';
                      const primaryImg = (prod.images && prod.images[0]) || prod.image_url;

                      return (
                        <tr key={prod.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="h-12 w-12 shrink-0 rounded-2xl bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center">
                                {primaryImg ? (
                                  <img src={primaryImg} alt={prod.name} className="h-full w-full object-cover" />
                                ) : (
                                  <Package size={20} className="text-gray-400" />
                                )}
                              </div>
                              <div>
                                <p className="font-semibold text-gray-900">{prod.name}</p>
                                <p className="text-xs text-gray-400 mt-0.5">
                                  Category: {prod.category || 'General'}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4 font-bold text-gray-900">
                            ₹{prod.price?.toLocaleString('en-IN')}
                            {(prod.compare_price || prod.compare_at_price) && (
                              <span className="text-xs text-gray-400 line-through ml-2">
                                ₹{(prod.compare_price || prod.compare_at_price)?.toLocaleString('en-IN')}
                              </span>
                            )}
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => handleStockChange(prod.id, stockVal, -1)}
                                className="h-8 w-8 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-700 transition-colors"
                              >
                                <Minus size={14} />
                              </button>
                              <span className={`w-10 text-center font-bold text-sm ${
                                stockVal < 5 ? 'text-amber-600' : 'text-gray-900'
                              }`}>
                                {stockVal}
                              </span>
                              <button
                                onClick={() => handleStockChange(prod.id, stockVal, 1)}
                                className="h-8 w-8 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-700 transition-colors"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <button
                              onClick={() => handleToggleProductActive(prod.id, isActive)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all ${
                                isActive 
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                                  : 'bg-gray-100 text-gray-500 border border-gray-200'
                              }`}
                            >
                              {isActive ? <Eye size={12} /> : <EyeOff size={12} />}
                              <span>{isActive ? 'Active Storefront' : 'Hidden'}</span>
                            </button>
                          </td>

                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => {
                                setSelectedProduct(prod);
                                setIsEditProductModalOpen(true);
                              }}
                              className="p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded-xl transition-all"
                              title="Edit Product"
                            >
                              <Edit3 size={18} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 3: 🎟️ Coupon & Promo Code Control Panel */}
      {activeTab === 'coupons' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="flex items-center justify-between bg-white p-5 rounded-3xl border border-gray-100 shadow-2xs">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Store Promotional Codes</h2>
              <p className="text-xs text-gray-500">Manage active checkout coupons and discount vouchers.</p>
            </div>
            <button
              onClick={() => setShowAddCouponModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-black text-white text-xs font-bold hover:bg-gray-800 transition-all shadow-2xs"
            >
              <Plus size={16} />
              <span>Create Coupon</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {coupons.map((coupon) => (
              <div key={coupon.id} className="rounded-3xl bg-white p-6 border border-gray-100 shadow-2xs flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
                      <Tag size={20} />
                    </div>
                    <div>
                      <span className="font-mono font-black text-base text-gray-900">{coupon.code}</span>
                      <p className="text-xs text-gray-400">Used {coupon.used_count || 0} times</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleCoupon(coupon.id, coupon.is_active)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      coupon.is_active ? 'bg-emerald-500' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        coupon.is_active ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="space-y-1 bg-gray-50/60 p-3 rounded-2xl border border-gray-100 text-xs">
                  <div className="flex justify-between text-gray-600">
                    <span>Discount:</span>
                    <span className="font-bold text-gray-900">
                      {coupon.discount_type === 'percentage' ? `${coupon.discount_value}% OFF` : `₹${coupon.discount_value} FLAT OFF`}
                    </span>
                  </div>
                  {coupon.min_order_value && coupon.min_order_value > 0 && (
                    <div className="flex justify-between text-gray-500">
                      <span>Min Order:</span>
                      <span>₹{coupon.min_order_value}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-gray-100">
                  <span>Status: <strong className={coupon.is_active ? 'text-emerald-600' : 'text-gray-500'}>
                    {coupon.is_active ? 'Active' : 'Disabled'}
                  </strong></span>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* Modal 1: Admin Order Detail Modal */}
      <AdminOrderDetailModal
        order={selectedOrder}
        isOpen={isOrderModalOpen}
        onClose={() => {
          setIsOrderModalOpen(false);
          setSelectedOrder(null);
        }}
        onStatusChange={fetchOrders}
      />

      {/* Modal 2: Admin Edit Product Modal */}
      <AdminEditProductModal
        product={selectedProduct}
        isOpen={isEditProductModalOpen}
        onClose={() => {
          setIsEditProductModalOpen(false);
          setSelectedProduct(null);
        }}
        onSaveSuccess={fetchProducts}
      />

      {/* Modal 3: Create Custom Coupon Modal */}
      {showAddCouponModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-gray-100 space-y-4">
            <h3 className="text-lg font-bold text-gray-900">Add New Promo Coupon</h3>
            
            <form onSubmit={handleAddCoupon} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
                  Coupon Code
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. FLASH20"
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-mono uppercase font-bold text-gray-900 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
                    Discount Type
                  </label>
                  <select
                    value={newCouponType}
                    onChange={(e) => setNewCouponType(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-900 outline-none"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Rupee (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
                    Discount Value
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newCouponValue}
                    onChange={(e) => setNewCouponValue(parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
                  Minimum Order Value (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={newCouponMinOrder}
                  onChange={(e) => setNewCouponMinOrder(parseFloat(e.target.value) || 0)}
                  placeholder="0 for no minimum"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-900 outline-none"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddCouponModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-black text-white text-xs font-bold hover:bg-gray-800"
                >
                  Create Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
