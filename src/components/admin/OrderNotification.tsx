import { useRealtimeOrders } from '../../hooks/useRealtimeOrders';
import { Bell, X, Volume2, VolumeX } from 'lucide-react';

export default function OrderNotification() {
  const { newOrderAlert, dismissAlert, audioEnabled, setAudioEnabled } = useRealtimeOrders();

  return (
    <>
      {/* Settings Toggle */}
      <button
        onClick={() => setAudioEnabled(!audioEnabled)}
        className="fixed bottom-4 right-4 p-3 bg-white border border-gray-200 rounded-full shadow-lg z-40"
        title={audioEnabled ? 'Disable sound' : 'Enable sound'}
      >
        {audioEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
      </button>

      {/* New Order Alert */}
      {newOrderAlert && (
        <div className="fixed top-4 right-4 bg-green-600 text-white p-4 rounded-xl shadow-2xl z-50 animate-in slide-in-from-right">
          <div className="flex items-start gap-3">
            <Bell className="w-5 h-5 mt-0.5" />
            <div>
              <p className="font-bold">New Order! 🎉</p>
              <p className="text-sm text-green-100">
                {newOrderAlert.customer_name} placed a ₹{newOrderAlert.amount} order
              </p>
              <p className="text-xs text-green-200 mt-1">
                {newOrderAlert.total_items} items • {newOrderAlert.pincode}
              </p>
              <div className="flex gap-2 mt-3">
                <a 
                  href={`/admin/orders?id=${newOrderAlert.id}`}
                  className="px-3 py-1.5 bg-white text-green-700 text-xs font-bold rounded-lg"
                >
                  View Order
                </a>
                <button 
                  onClick={dismissAlert}
                  className="px-3 py-1.5 border border-green-400 text-white text-xs font-bold rounded-lg"
                >
                  Dismiss
                </button>
              </div>
            </div>
            <button onClick={dismissAlert} className="text-green-200 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
