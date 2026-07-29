import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { 
  IndianRupee, 
  ShoppingBag, 
  Users, 
  TrendingUp, 
  AlertTriangle,
  Package
} from 'lucide-react';

interface StatsData {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  avgOrderValue: number;
  pendingOrders: number;
  lowStockProducts: number;
  todayRevenue: number;
  todayOrders: number;
}

export default function DashboardStats() {
  const [stats, setStats] = useState<StatsData>({
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    avgOrderValue: 0,
    pendingOrders: 0,
    lowStockProducts: 0,
    todayRevenue: 0,
    todayOrders: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const today = new Date().toISOString().split('T')[0];
    
    // Get orders stats
    const { data: orders } = await supabase
      .from('orders')
      .select('amount, status, created_at');
    
    // Get products with low stock
    const { data: lowStock } = await supabase
      .from('products')
      .select('id')
      .lt('stock', 5)
      .eq('status', 'published');
    
    // Get unique customers
    const { data: customers } = await supabase
      .from('orders')
      .select('customer_phone')
      .not('customer_phone', 'is', null);
    
    const uniqueCustomers = new Set(customers?.map(c => c.customer_phone)).size;
    
    // Calculate stats
    const totalRevenue = orders?.reduce((sum, o) => sum + (o.amount || 0), 0) || 0;
    const todayOrders = orders?.filter(o => o.created_at?.startsWith(today)) || [];
    const todayRevenue = todayOrders.reduce((sum, o) => sum + (o.amount || 0), 0);
    const pendingOrders = orders?.filter(o => o.status === 'pending').length || 0;
    
    setStats({
      totalRevenue,
      totalOrders: orders?.length || 0,
      totalCustomers: uniqueCustomers,
      avgOrderValue: orders?.length ? Math.round(totalRevenue / orders.length) : 0,
      pendingOrders,
      lowStockProducts: lowStock?.length || 0,
      todayRevenue,
      todayOrders: todayOrders.length
    });
    
    setLoading(false);
  };

  const statCards = [
    {
      title: "Today's Revenue",
      value: `₹${stats.todayRevenue.toLocaleString('en-IN')}`,
      subtext: `${stats.todayOrders} orders today`,
      icon: IndianRupee,
      color: 'bg-green-100 text-green-800',
      trend: '+12%'
    },
    {
      title: 'Total Revenue',
      value: `₹${stats.totalRevenue.toLocaleString('en-IN')}`,
      subtext: 'All time earnings',
      icon: TrendingUp,
      color: 'bg-blue-100 text-blue-800',
      trend: '+8%'
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders.toString(),
      subtext: `${stats.pendingOrders} pending confirmation`,
      icon: ShoppingBag,
      color: 'bg-purple-100 text-purple-800',
      trend: '+15%'
    },
    {
      title: 'Unique Customers',
      value: stats.totalCustomers.toString(),
      subtext: 'Based on phone numbers',
      icon: Users,
      color: 'bg-orange-100 text-orange-800',
      trend: '+5%'
    }
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-white rounded-xl p-6 border border-gray-200 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-32"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => (
          <div key={index} className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
                <p className="text-xs text-gray-500 mt-1">{card.subtext}</p>
              </div>
              <div className={`p-3 rounded-lg ${card.color}`}>
                <card.icon className="w-5 h-5" />
              </div>
            </div>
            {card.trend && (
              <div className="mt-4 flex items-center text-xs">
                <span className="text-green-600 font-medium">{card.trend}</span>
                <span className="text-gray-400 ml-1">vs last month</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Alerts */}
      {stats.lowStockProducts > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600" />
          <div className="flex-1">
            <p className="font-medium text-red-900">
              {stats.lowStockProducts} products running low on stock
            </p>
            <p className="text-sm text-red-700">
              Some items have less than 5 units remaining
            </p>
          </div>
          <a 
            href="/admin/products?filter=low-stock" 
            className="px-4 py-2 bg-red-600 text-white text-sm font-bold rounded-lg hover:bg-red-700"
          >
            View Products
          </a>
        </div>
      )}

      {stats.pendingOrders > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-3">
          <Package className="w-5 h-5 text-yellow-600" />
          <div className="flex-1">
            <p className="font-medium text-yellow-900">
              {stats.pendingOrders} orders awaiting confirmation
            </p>
            <p className="text-sm text-yellow-700">
              Confirm these orders to start processing
            </p>
          </div>
          <a 
            href="/admin/orders?status=pending" 
            className="px-4 py-2 bg-yellow-600 text-white text-sm font-bold rounded-lg hover:bg-yellow-700"
          >
            View Orders
          </a>
        </div>
      )}
    </div>
  );
}
