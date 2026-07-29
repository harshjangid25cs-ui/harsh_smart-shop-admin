import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { X, Phone, MapPin, Package, Printer, Send } from 'lucide-react';
import { Order } from './OrderList';

interface OrderDetailModalProps {
  order: Order;
  onClose: () => void;
  onStatusChange: () => void;
}

export default function OrderDetailModal({ order, onClose, onStatusChange }: OrderDetailModalProps) {
  const [trackingId, setTrackingId] = useState(order.tracking_id || '');
  const [updating, setUpdating] = useState(false);

  const updateTracking = async () => {
    setUpdating(true);
    const { error } = await supabase
      .from('orders')
      .update({ tracking_id: trackingId })
      .eq('id', order.id);

    setUpdating(false);

    if (error) {
      console.error('Update tracking error:', error);
      alert('Failed to update tracking ID: ' + error.message);
    } else {
      alert('Tracking ID updated successfully!');
      onStatusChange();
    }
  };

  const printInvoice = () => {
    window.open(`/admin/invoice/${order.id}`, '_blank');
  };

  const sendWhatsApp = () => {
    const message = `Hi ${order.customer_name}, your order #${order.id.slice(0,8)} is ${order.status}. Amount: ₹${order.amount}. Track: ${trackingId || 'N/A'}`;
    const url = `https://wa.me/${order.customer_phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between z-10">
          <div>
            <h2 className="text-xl font-bold">Order #{order.id.slice(0,8).toUpperCase()}</h2>
            <p className="text-sm text-gray-500">
              {new Date(order.created_at).toLocaleString('en-IN')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={printInvoice} className="p-2 hover:bg-gray-100 rounded-lg" title="Print Invoice">
              <Printer className="w-5 h-5" />
            </button>
            <button onClick={sendWhatsApp} className="p-2 hover:bg-green-50 text-green-600 rounded-lg" title="Send WhatsApp">
              <Send className="w-5 h-5" />
            </button>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Customer Info */}
          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="font-bold mb-3">Customer Details</h3>
            <div className="space-y-2">
              <p className="font-medium">{order.customer_name}</p>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone className="w-4 h-4" />
                <a href={`tel:${order.customer_phone}`} className="text-blue-600 hover:underline">
                  {order.customer_phone}
                </a>
                {order.phone_verified && <span className="text-green-600 text-xs">(Verified)</span>}
              </div>
              {order.customer_email && (
                <p className="text-sm text-gray-600">{order.customer_email}</p>
              )}
              <div className="flex items-start gap-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4 mt-0.5" />
                <p>{order.full_address}, {order.pincode}</p>
              </div>
            </div>
          </div>

          {/* Items */}
          <div>
            <h3 className="font-bold mb-3">Order Items</h3>
            <div className="space-y-3">
              {order.order_items?.map((item: any, idx: number) => (
                <div key={idx} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                  <img src={item.image || 'https://via.placeholder.com/150'} alt={item.name} className="w-12 h-12 rounded-lg object-cover bg-gray-100" />
                  <div className="flex-1">
                    <p className="font-medium">{item.name}</p>
                    {item.size && <span className="text-xs text-gray-500">Size: {item.size}</span>}
                    {item.color && <span className="text-xs text-gray-500 ml-2">Color: {item.color}</span>}
                  </div>
                  <div className="text-right">
                    <p className="font-bold">₹{item.price}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tracking */}
          <div>
            <h3 className="font-bold mb-3">Shipping Details</h3>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter Tracking ID"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-200"
              />
              <button
                onClick={updateTracking}
                disabled={updating}
                className="px-4 py-2 bg-black text-white rounded-lg font-bold disabled:opacity-50"
              >
                {updating ? 'Saving...' : 'Update'}
              </button>
            </div>
          </div>

          {/* Totals */}
          <div className="border-t border-gray-200 pt-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">Subtotal</span>
              <span>₹{order.amount}</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">Shipping</span>
              <span className="text-green-600">Free</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
              <span>Total (COD)</span>
              <span>₹{order.cod_amount || order.amount}</span>
            </div>
          </div>

          {/* Status Actions */}
          <div className="flex gap-3 pt-4">
            {order.status !== 'delivered' && order.status !== 'cancelled' && (
              <>
                {order.status === 'pending' && (
                  <button
                    onClick={async () => {
                      await supabase.from('orders').update({ status: 'confirmed' }).eq('id', order.id);
                      onStatusChange();
                      onClose();
                    }}
                    className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold"
                  >
                    Confirm Order
                  </button>
                )}
                {order.status === 'confirmed' && (
                  <button
                    onClick={async () => {
                      await supabase.from('orders').update({ status: 'shipped' }).eq('id', order.id);
                      onStatusChange();
                      onClose();
                    }}
                    className="flex-1 py-3 bg-purple-600 text-white rounded-xl font-bold"
                  >
                    Mark as Shipped
                  </button>
                )}
                {order.status === 'shipped' && (
                  <button
                    onClick={async () => {
                      await supabase.from('orders').update({ status: 'delivered' }).eq('id', order.id);
                      onStatusChange();
                      onClose();
                    }}
                    className="flex-1 py-3 bg-green-600 text-white rounded-xl font-bold"
                  >
                    Mark Delivered
                  </button>
                )}
                <button
                  onClick={async () => {
                    if (confirm('Cancel this order?')) {
                      await supabase.from('orders').update({ status: 'cancelled' }).eq('id', order.id);
                      onStatusChange();
                      onClose();
                    }
                  }}
                  className="px-6 py-3 border border-red-200 text-red-600 rounded-xl font-bold"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
