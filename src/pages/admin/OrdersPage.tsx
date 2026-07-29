import OrderList from '../../components/admin/OrderList';

export default function OrdersPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-xl font-bold">Orders</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500">Manage COD orders</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <OrderList />
      </div>
    </div>
  );
}
