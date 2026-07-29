import { useState } from 'react';
import CouponForm from '../../components/admin/CouponForm';
import CouponList from '../../components/admin/CouponList';

export default function CouponsPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-xl font-bold">Coupons & Discounts</h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <CouponForm onSuccess={() => setRefreshKey(k => k + 1)} />
          </div>
          <div>
            <h3 className="font-bold text-lg mb-4">Active Coupons</h3>
            <CouponList refresh={refreshKey} />
          </div>
        </div>
      </div>
    </div>
  );
}
