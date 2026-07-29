import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Copy, CheckCircle, Pause, Play, Trash2, TrendingUp } from 'lucide-react';

interface CouponWithUsage {
  id: string;
  code: string;
  description: string;
  discount_type: string;
  discount_value: number;
  min_order_value: number;
  used_count: number;
  max_uses: number;
  is_active: boolean;
  valid_until: string;
  total_discount_given: number;
}

export default function CouponList({ refresh }: { refresh: number }) {
  const [coupons, setCoupons] = useState<CouponWithUsage[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    fetchCoupons();
  }, [refresh]);

  const fetchCoupons = async () => {
    const { data: couponsData } = await supabase
      .from('coupons')
      .select('*')
      .order('created_at', { ascending: false });

    // Get usage stats
    const { data: usageData } = await supabase
      .from('coupon_usage')
      .select('coupon_id, discount_amount');

    const usageMap: Record<string, { count: number; total: number }> = {};
    usageData?.forEach(u => {
      if (!usageMap[u.coupon_id]) usageMap[u.coupon_id] = { count: 0, total: 0 };
      usageMap[u.coupon_id].count += 1;
      usageMap[u.coupon_id].total += u.discount_amount || 0;
    });

    const enriched = couponsData?.map(c => ({
      ...c,
      used_count: usageMap[c.id]?.count || c.used_count || 0,
      total_discount_given: usageMap[c.id]?.total || 0
    }));

    setCoupons(enriched || []);
    setLoading(false);
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const toggleStatus = async (id: string, current: boolean) => {
    await supabase.from('coupons').update({ is_active: !current }).eq('id', id);
    fetchCoupons();
  };

  const deleteCoupon = async (id: string) => {
    if (!confirm('Delete this coupon?')) return;
    await supabase.from('coupons').delete().eq('id', id);
    fetchCoupons();
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="space-y-4">
      {coupons.length === 0 ? (
        <div className="text-center py-8 text-gray-500 bg-white rounded-xl border border-gray-200">
          No coupons created yet.
        </div>
      ) : (
        coupons.map((coupon) => {
          const usagePercent = (coupon.used_count / (coupon.max_uses || 1)) * 100;
          const isExpired = coupon.valid_until && new Date(coupon.valid_until) < new Date();
          
          return (
            <div 
              key={coupon.id} 
              className={`bg-white rounded-xl border p-4 ${coupon.is_active && !isExpired ? 'border-gray-200' : 'border-gray-200 opacity-60'}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-bold text-lg font-mono">{coupon.code}</h4>
                    <button
                      onClick={() => copyCode(coupon.code)}
                      className="text-gray-400 hover:text-black"
                    >
                      {copiedCode === coupon.code ? <CheckCircle className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                    {isExpired && <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">Expired</span>}
                    {!coupon.is_active && <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">Paused</span>}
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3">{coupon.description || 'No description'}</p>
                  
                  <div className="flex items-center gap-4 text-sm">
                    <span className="font-bold text-black">
                      {coupon.discount_type === 'percentage' ? `${coupon.discount_value}% OFF` : `₹${coupon.discount_value} OFF`}
                    </span>
                    <span className="text-gray-500">Min: ₹{coupon.min_order_value || 0}</span>
                    <span className="text-gray-500">Used: {coupon.used_count}/{coupon.max_uses}</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${usagePercent > 80 ? 'bg-red-500' : 'bg-green-500'}`}
                      style={{ width: `${Math.min(usagePercent, 100)}%` }}
                    />
                  </div>
                  
                  {coupon.total_discount_given > 0 && (
                    <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      Total discount given: ₹{coupon.total_discount_given.toLocaleString()}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => toggleStatus(coupon.id, coupon.is_active)}
                    className={`p-2 rounded-lg ${coupon.is_active ? 'hover:bg-yellow-50 text-yellow-600' : 'hover:bg-green-50 text-green-600'}`}
                    title={coupon.is_active ? 'Pause' : 'Activate'}
                  >
                    {coupon.is_active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => deleteCoupon(coupon.id)}
                    className="p-2 hover:bg-red-50 text-red-600 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
