import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

interface DailyRevenue {
  date: string;
  amount: number;
  orders: number;
}

export default function RevenueChart() {
  const [data, setData] = useState<DailyRevenue[]>([]);
  const [period, setPeriod] = useState<'7days' | '30days' | '90days'>('7days');

  useEffect(() => {
    fetchRevenueData();
  }, [period]);

  const fetchRevenueData = async () => {
    const days = period === '7days' ? 7 : period === '30days' ? 30 : 90;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const { data: orders } = await supabase
      .from('orders')
      .select('amount, created_at')
      .gte('created_at', startDate.toISOString())
      .eq('status', 'delivered');
    
    // Group by date
    const grouped: Record<string, { amount: number; orders: number }> = {};
    
    // Initialize all dates with 0
    for (let i = 0; i < days; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      grouped[dateStr] = { amount: 0, orders: 0 };
    }
    
    // Fill with actual data
    orders?.forEach(order => {
      if (order.created_at) {
        const date = order.created_at.split('T')[0];
        if (grouped[date]) {
          grouped[date].amount += order.amount || 0;
          grouped[date].orders += 1;
        }
      }
    });
    
    const chartData = Object.entries(grouped)
      .map(([date, values]) => ({
        date,
        amount: values.amount,
        orders: values.orders
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
    
    setData(chartData);
  };

  const maxAmount = Math.max(...data.map(d => d.amount), 1);
  const chartHeight = 200;
  const chartWidth = 600;
  const barWidth = chartWidth / data.length - 4;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-bold text-gray-900">Revenue Overview</h3>
        <div className="flex gap-2">
          {(['7days', '30days', '90days'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg ${
                period === p 
                  ? 'bg-black text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {p === '7days' ? '7 Days' : p === '30days' ? '30 Days' : '90 Days'}
            </button>
          ))}
        </div>
      </div>

      {data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-gray-400">
          No data available
        </div>
      ) : (
        <div className="overflow-x-auto">
          <svg 
            viewBox={`0 0 ${chartWidth} ${chartHeight + 40}`} 
            className="w-full min-w-[600px]"
          >
            {/* Bars */}
            {data.map((item, index) => {
              const barHeight = (item.amount / maxAmount) * chartHeight;
              const x = index * (barWidth + 4) + 2;
              const y = chartHeight - barHeight;
              
              return (
                <g key={item.date}>
                  {/* Bar */}
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    fill="#000000"
                    rx={4}
                  />
                  {/* Amount label on top */}
                  {item.amount > 0 && (
                    <text
                      x={x + barWidth / 2}
                      y={y - 5}
                      textAnchor="middle"
                      className="text-xs fill-gray-600"
                      style={{ fontSize: '10px' }}
                    >
                      ₹{(item.amount / 1000).toFixed(0)}k
                    </text>
                  )}
                  {/* Date label */}
                  <text
                    x={x + barWidth / 2}
                    y={chartHeight + 20}
                    textAnchor="middle"
                    className="text-xs fill-gray-500"
                    style={{ fontSize: '10px' }}
                  >
                    {new Date(item.date).getDate()}
                  </text>
                </g>
              );
            })}
            
            {/* Base line */}
            <line
              x1="0"
              y1={chartHeight}
              x2={chartWidth}
              y2={chartHeight}
              stroke="#e5e7eb"
              strokeWidth="1"
            />
          </svg>
        </div>
      )}
      
      <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
        <span>Total: ₹{data.reduce((sum, d) => sum + d.amount, 0).toLocaleString('en-IN')}</span>
        <span>{data.reduce((sum, d) => sum + d.orders, 0)} orders</span>
      </div>
    </div>
  );
}
