import DashboardStats from '../../components/admin/DashboardStats';
import RevenueChart from '../../components/admin/RevenueChart';
import { TopProducts, RecentOrders } from '../../components/admin/DashboardWidgets';

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-xl font-bold">Dashboard</h1>
            <p className="text-sm text-gray-500">Welcome back! Here's your business overview.</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Stats */}
        <DashboardStats />
        
        {/* Charts */}
        <RevenueChart />
        
        {/* Widgets Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TopProducts />
          <RecentOrders />
        </div>
      </div>
    </div>
  );
}
